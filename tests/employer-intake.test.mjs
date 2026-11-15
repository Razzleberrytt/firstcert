import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const backend = readFileSync("app/api/employer-interest/route.ts", "utf8");
const frontend = readFileSync("app/employers/EmployerInterestForm.tsx", "utf8");
const employer = readFileSync("app/employers/page.tsx", "utf8");
const privacy = readFileSync("app/privacy/page.tsx", "utf8");
const deployment = readFileSync("docs/FC005-FORM-DEPLOYMENT.md", "utf8");
const envExample = readFileSync(".env.example", "utf8");

test("response is saved only after confirmed Airtable record creation", () => {
  assert.match(backend, /https:\/\/api\.airtable\.com\/v0\//);
  assert.match(backend, /upstream\.ok/);
  assert.match(backend, /typeof result\.records\[0\]\?\.id !== "string"/);
  assert.match(backend, /return reply\("Thanks\. Your research response has been saved\.", 201\)/);
  assert.match(backend, /temporarily unavailable/);
  assert.match(frontend, /result\.status === 201/);
});

test("server refuses to collect data without explicit enablement and private credentials", () => {
  assert.match(backend, /FIRSTCERT_FORM_ENABLED === "true"/);
  assert.match(backend, /AIRTABLE_PERSONAL_ACCESS_TOKEN/);
  assert.match(backend, /AIRTABLE_BASE_ID/);
  assert.match(backend, /AIRTABLE_TABLE_ID/);
  assert.match(backend, /FIRSTCERT_PRIVACY_CONTACT_EMAIL/);
  assert.match(backend, /Employer interest submissions are not available yet\.", 503/);
  assert.match(backend, /request\.headers\.get\("origin"\)/);
  assert.match(backend, /Submission origin is not allowed\.", 403/);
  assert.match(backend, /payload is too large|Submission is too large/);
  assert.match(envExample, /FIRSTCERT_FORM_ENABLED=false/);
  assert.doesNotMatch(envExample, /pat[a-zA-Z0-9]{20,}/);
});

test("FC-005 evidence categories remain separate from purchases", () => {
  assert.match(backend, /"Expected Seats \(12 months\)"/);
  assert.match(backend, /"Reasons for Premium"/);
  assert.match(backend, /"Training Delay Experience"/);
  assert.match(backend, /"Conditional Purchase Intent"/);
  assert.match(backend, /"Follow-up Permission"/);
  assert.match(backend, /"Evidence Stage": "Interest form"/);
  assert.match(frontend, /not reserve seats or commit you to a purchase/);
  assert.match(frontend, /Which benefits might justify paying \$10 more per employee/);
  assert.match(deployment, /Do not count any form submission as a sale/);
});

test("intake enforces basic validation, consent, and truthful fallback", () => {
  assert.match(backend, /!Number\.isInteger\(seatCount\)/);
  assert.match(backend, /!consent/);
  assert.match(backend, /followUp && !workEmail/);
  assert.match(backend, /new Set\(reasonValues\)\.size/);
  assert.match(backend, /typeof startedAt !== "number"/);
  assert.match(backend, /honey\.length > 0/);
  assert.match(backend, /AbortSignal\.timeout/);
  assert.match(frontend, /aria-live="polite"/);
  assert.match(frontend, /research privacy notice/);
  assert.match(employer, /research intake is not yet enabled/);
  assert.match(privacy, /private Airtable research database/);
});

test("retries are idempotent in Airtable instead of creating duplicate leads", () => {
  assert.match(frontend, /submissionId\.current = crypto\.randomUUID\(\)/);
  assert.match(frontend, /submissionId: submissionId\.current/);
  assert.match(backend, /form\.submissionId/);
  assert.match(backend, /\[0-9a-f\]\{8\}/i);
  assert.match(backend, /"Submission ID": submissionId/);
  assert.match(backend, /method: "PATCH"/);
  assert.match(backend, /performUpsert: \{ fieldsToMergeOn: \["Submission ID"\] \}/);
  assert.match(backend, /result\.records\[0\]\?\.fields\?\.\["Submission ID"\] !== submissionId/);
  assert.match(deployment, /replay the identical submission UUID/i);
});
