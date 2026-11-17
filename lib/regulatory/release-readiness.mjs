/**
 * FirstCert's pre-authorization release decision.
 *
 * This module does not unlock a production capability. Even if all evidence
 * fields are filled in, human approval and a separately reviewed release
 * mechanism would still be required. It is not a signature or authority
 * verifier: fields in a Git repository are claims, not state approval.
 */
export const REQUIRED_GATE_IDS = Object.freeze(["G0","G1","G2","G3","G4"]);
export const LIVE_CAPABILITIES = Object.freeze([
  "publicEnrollment",
  "stateCreditTraining",
  "payments",
  "qualifyingExams",
  "certificates",
  "rosterSubmission",
]);

export function evaluateRegulatoryEvidence(input) {
  const reasons = [];
  if (!input || typeof input !== "object" || Array.isArray(input) ||
      input.schemaVersion !== 1) {
    reasons.push("invalid_evidence_register");
  }
  const gates = Array.isArray(input?.gateDecisions) ? input.gateDecisions : [];
  const gateIds = gates.map(g => g?.id);
  if (gates.length !== REQUIRED_GATE_IDS.length ||
      new Set(gateIds).size !== REQUIRED_GATE_IDS.length ||
      REQUIRED_GATE_IDS.some(id => !gateIds.includes(id))) {
    reasons.push("missing_or_duplicate_gate");
  }
  for (const id of REQUIRED_GATE_IDS) {
    const gate = gates.find(g => g?.id === id);
    if (!gate || gate.state !== "verified" ||
        typeof gate.writtenAuthorityEvidence !== "string" ||
        gate.writtenAuthorityEvidence.trim().length === 0) {
      reasons.push("gate_" + id + "_not_verified");
    }
  }
  if (input?.certifiedTrainingProvider !== true ||
      typeof input?.providerCertificationEvidence !== "string" ||
      !input.providerCertificationEvidence.trim()) {
    reasons.push("provider_certification_unverified");
  }
  if (input?.correspondence?.responseStatus !== "written_response_received" ||
      input?.correspondence?.agencyRouteVerified !== true) {
    reasons.push("agency_inquiry_unresolved");
  }
  if (!Array.isArray(input?.unresolvedDecisions) ||
      input.unresolvedDecisions.length !== 0) {
    reasons.push("regulatory_interpretations_outstanding");
  }

  const preconditionsComplete = reasons.length === 0;
  // A clean evidence file still does not prove the supplied references are
  // authentic, current, applicable or reviewed by qualified personnel.
  // Never return a boolean that authorizes live regulated operation.
  return Object.freeze({
    status: preconditionsComplete ? "MANUAL_AUTHORITY_REVIEW_REQUIRED" : "BLOCKED",
    reasons: Object.freeze(reasons),
    capabilities: Object.freeze(Object.fromEntries(
      LIVE_CAPABILITIES.map(capability => [capability, false]),
    )),
    releaseAuthorized: false,
  });
}
