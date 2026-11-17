/**
 * Release-blocking CI safeguard for FirstCert's pre-approval state.
 * This runs alongside tests; it never issues permits or activates a route.
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { evaluateRegulatoryEvidence } from "../lib/regulatory/release-readiness.mjs";

const evidence=JSON.parse(readFileSync("config/regulatory-evidence.json","utf8"));
const result=evaluateRegulatoryEvidence(evidence);
assert.equal(result.status,"BLOCKED",
  "FirstCert is pre-approval: evidence changes require deliberate regulatory and release review");
assert.equal(result.releaseAuthorized,false);
assert.equal(evidence.certifiedTrainingProvider,false);
assert.equal(evidence.authorizationToOfferStateCredit,false);
for(const key of [
  "publicEnrollmentEnabled","paymentsEnabled","certificatesEnabled","stateReportingEnabled",
]) assert.equal(evidence[key],false,key+" must remain OFF");

function listFiles(dir) {
  const out=[];
  for (const item of readdirSync(dir,{withFileTypes:true})) {
    const path=join(dir,item.name);
    if (item.isDirectory()) out.push(...listFiles(path));
    else if (item.isFile()) out.push(relative(".",path).replaceAll("\\","/"));
  }
  return out;
}
const routes=listFiles("app").filter(path=>/\/(?:route|page)\.(?:tsx?|jsx?)$/.test(path));
const publicRoutes=routes.filter(path=>
  /^app\/(?:learn|enroll|checkout|student|students|training|certificates|billing|reports)(?:\/|$)/.test(path) ||
  /^app\/api\/(?:learners?|students?|enrollments?|payments?|checkout|certificates?|roster|reports|qualifying-exams?)(?:\/|$)/.test(path)
);
assert.deepEqual(publicRoutes,[],
  "Unapproved public learner/certification route detected: "+publicRoutes.join(", "));

console.log(JSON.stringify({
  regulatoryRelease:"BLOCKED",
  officialProviderApproval:false,
  activePublicTraining:false,
  blockedReasons:result.reasons,
  reviewedRouteFiles:routes.length,
  forbiddenPublicLearnerRoutes:publicRoutes.length,
  stateCreditEnabled:false,
},null,2));
