import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  evaluateRegulatoryEvidence, REQUIRED_GATE_IDS, LIVE_CAPABILITIES,
} from "../lib/regulatory/release-readiness.mjs";

const current = JSON.parse(readFileSync("config/regulatory-evidence.json","utf8"));
const denied = result => {
  assert.equal(result.releaseAuthorized, false);
  assert.ok(Object.values(result.capabilities).every(value => value === false));
  assert.deepEqual(Object.keys(result.capabilities), [...LIVE_CAPABILITIES]);
};
const clone = x => JSON.parse(JSON.stringify(x));

test("documented pre-approval register keeps FirstCert fully blocked", () => {
  const result = evaluateRegulatoryEvidence(current);
  assert.equal(result.status,"BLOCKED");
  denied(result);
  assert.deepEqual(current.gateDecisions.map(g=>g.id), [...REQUIRED_GATE_IDS]);
  assert.equal(current.gateDecisions.find(g=>g.id==="G0").state, "blocked");
  assert.equal(current.correspondence.responseStatus, "not_found_as_of_review");
  assert.equal(current.certifiedTrainingProvider, false);
  assert.equal(current.authorizationToOfferStateCredit, false);
  assert.equal(current.publicEnrollmentEnabled, false);
  assert.equal(current.paymentsEnabled, false);
  assert.equal(current.certificatesEnabled, false);
  assert.equal(current.stateReportingEnabled, false);
  assert.equal(current.proposedEditorialInstructionMinutes, 230);
  assert.ok(current.unresolvedDecisions.some(x => x.id==="instruction_duration"));
  assert.ok(current.unresolvedDecisions.some(x => x.id==="async_delivery"));
  assert.ok(result.reasons.includes("agency_inquiry_unresolved"));
  assert.ok(result.reasons.includes("regulatory_interpretations_outstanding"));
});

test("missing, duplicated, malformed or unsubstantiated gates fail closed", () => {
  for (const candidate of [
    undefined, null, {}, [], { schemaVersion:0 },
    {...current,gateDecisions:current.gateDecisions.slice(0,4)},
    {...current,gateDecisions:[...current.gateDecisions.slice(0,4),current.gateDecisions[0]]},
    {...current,gateDecisions:[...current.gateDecisions,"G4"]},
  ]) {
    const result=evaluateRegulatoryEvidence(candidate);
    assert.equal(result.status,"BLOCKED");
    denied(result);
  }
  const partially = clone(current);
  partially.gateDecisions[0].state="verified";
  partially.gateDecisions[0].writtenAuthorityEvidence=" ";
  const result=evaluateRegulatoryEvidence(partially);
  assert.equal(result.status,"BLOCKED");
  assert.ok(result.reasons.includes("gate_G0_not_verified"));
  denied(result);
});

test("even all user-edited 'verified' claims never unlock regulated features", () => {
  const fabricated=clone(current);
  fabricated.gateDecisions.forEach(g => {
    g.state="verified";
    g.writtenAuthorityEvidence="UNVERIFIED-EXAMPLE-CLAIM";
  });
  fabricated.certifiedTrainingProvider=true;
  fabricated.providerCertificationEvidence="UNVERIFIED-EXAMPLE-CLAIM";
  fabricated.correspondence.responseStatus="written_response_received";
  fabricated.correspondence.agencyRouteVerified=true;
  fabricated.unresolvedDecisions=[];
  const result=evaluateRegulatoryEvidence(fabricated);
  assert.equal(result.status,"MANUAL_AUTHORITY_REVIEW_REQUIRED");
  denied(result);
});

test("Gmail approval of a personal server permit is never FirstCert provider approval", () => {
  const fabricated=clone(current);
  fabricated.providerCertificationEvidence="personal-server-permit";
  fabricated.certifiedTrainingProvider=false;
  const result=evaluateRegulatoryEvidence(fabricated);
  assert.equal(result.status,"BLOCKED");
  assert.ok(result.reasons.includes("provider_certification_unverified"));
  denied(result);
});
