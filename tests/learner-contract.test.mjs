import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function read(path) { return readFileSync(path, "utf8"); }
function loadTs(path) {
  const compiled = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("module", "exports", compiled)(loaded, loaded.exports);
  return loaded.exports;
}

const workflow = loadTs("lib/learner/lifecycle.ts");
const approval = {
  state: "authorized",
  courseVersion: "future-approved-v1",
  providerApprovalReference: "provider-reference-123",
  curriculumApprovalReference: "curriculum-reference-123",
  deliveryModelReference: "delivery-reference-123",
  instructorPolicyReference: "instructor-reference-123",
  examinationPolicyReference: "exam-reference-123",
  reportingProtocolReference: "reporting-reference-123",
  verifiedAgainstOfficialRecordAt: new Date(Date.now() - 60000).toISOString(),
};
const completion = {
  learnerId: "user-uuid-123",
  enrollmentId: "enrollment-uuid-123",
  courseVersion: "future-approved-v1",
  identityVerificationReference: "verified-identity-123",
  supervisedInstructionEvidenceReference: "instructor-attendance-ref-123",
  attendanceValidationReference: "validated-hours-123",
  approvedInstructorReference: "instructor-id-123",
  verifiedExamAttemptReference: "qualified-exam-123",
  examOutcome: "passed",
  independentHumanReviewReference: "review-signoff-123",
};
const version = approval.courseVersion;

test("program approval is fail-closed before a verified, version-matched authorization", () => {
  assert.equal(workflow.evaluateProgramApproval(version).allowed, false);
  assert.equal(workflow.evaluateProgramApproval(version, { ...approval, state: "draft" }).allowed, false);
  assert.equal(workflow.evaluateProgramApproval("different-v1", approval).allowed, false);
  assert.equal(workflow.evaluateProgramApproval(version, { ...approval, providerApprovalReference: "" }).allowed, false);
  assert.equal(workflow.evaluateProgramApproval(version, { ...approval, verifiedAgainstOfficialRecordAt: "not a date" }).allowed, false);
  assert.equal(workflow.evaluateProgramApproval(version, { ...approval, verifiedAgainstOfficialRecordAt: "2999-11-15" }).allowed, false);
  assert.equal(workflow.evaluateProgramApproval(version, approval).allowed, true);
});

test("enrollment workflow refuses regulated actions without prerequisites", () => {
  assert.throws(() => workflow.transitionEnrollment("draft", { type: "enroll" }, undefined, version), /Regulatory gate/);
  assert.throws(() => workflow.transitionEnrollment("draft", { type: "enroll" }, approval, "preview-course"), /Regulatory gate/);
  assert.equal(workflow.transitionEnrollment("draft", { type: "enroll" }, approval, version), "enrolled");
  assert.equal(workflow.transitionEnrollment("enrolled", { type: "start_instruction" }, approval, version), "in_progress");
  assert.equal(workflow.transitionEnrollment("in_progress", { type: "send_for_review" }, approval, version), "review_required");
  assert.throws(() => workflow.transitionEnrollment("draft", { type: "start_instruction" }, approval, version), /Invalid/);
  assert.throws(() => workflow.transitionEnrollment("in_progress", { type: "verify_course_completion", evidence: completion }, approval, version), /Invalid/);
  assert.throws(() => workflow.transitionEnrollment("review_required", { type: "verify_course_completion", evidence: completion }, undefined, version), /Regulatory gate/);
  assert.throws(() => workflow.transitionEnrollment("review_required", { type: "verify_course_completion", evidence: { ...completion, courseVersion: "wrong" } }, approval, version), /Wrong course version/);
  assert.equal(workflow.transitionEnrollment("review_required", { type: "verify_course_completion", evidence: completion }, approval, version), "course_completion_verified");
  assert.throws(() => workflow.transitionEnrollment("course_completion_verified", { type: "enroll" }, approval, version), /Terminal/);
});

test("course completion requires independent evidence, not browser reviews or practice scores", () => {
  assert.equal(workflow.evaluateCompletion(approval, completion).allowed, true);
  for (const field of [
    "identityVerificationReference",
    "supervisedInstructionEvidenceReference",
    "attendanceValidationReference",
    "approvedInstructorReference",
    "verifiedExamAttemptReference",
    "independentHumanReviewReference",
  ]) {
    const incomplete = { ...completion, [field]: "" };
    const verdict = workflow.evaluateCompletion(approval, incomplete);
    assert.equal(verdict.allowed, false, field);
    assert.throws(() => workflow.transitionEnrollment("review_required", {
      type: "verify_course_completion", evidence: incomplete,
    }, approval, version), /Completion gate/);
  }
  assert.equal(workflow.evaluateCompletion(approval, { ...completion, examOutcome: "failed" }).allowed, false);
  assert.equal(workflow.evaluateCompletion(undefined, completion).allowed, false);
  assert.equal(workflow.transitionEnrollment("draft", {
    type: "void", reasonReference: "manager-decision-123",
  }, undefined, version), "voided");
  assert.throws(() => workflow.transitionEnrollment("voided", {
    type: "enroll",
  }, approval, version), /Terminal/);
});

test("reporting cannot claim state acceptance without transmission and a state receipt", () => {
  assert.throws(() => workflow.transitionReporting("not_queued", {
    type: "queue", enrollmentState: "in_progress", reportingProcedureReference: "approved-reporting-123",
  }), /Invalid/);
  assert.equal(workflow.transitionReporting("not_queued", {
    type: "queue", enrollmentState: "course_completion_verified",
    reportingProcedureReference: "approved-reporting-123",
  }), "queued");
  assert.throws(() => workflow.transitionReporting("queued", {
    type: "acknowledge", acceptedAt: new Date().toISOString(), stateReceiptReference: "state-acceptance-123",
  }), /Invalid/);
  assert.equal(workflow.transitionReporting("queued", {
    type: "transmit", sentAt: new Date(Date.now() - 1000).toISOString(),
    submissionReference: "submission-id-123",
  }), "transmitted");
  assert.throws(() => workflow.transitionReporting("transmitted", {
    type: "acknowledge", acceptedAt: new Date().toISOString(), stateReceiptReference: "",
  }), /Invalid/);
  assert.equal(workflow.transitionReporting("transmitted", {
    type: "acknowledge", acceptedAt: new Date().toISOString(), stateReceiptReference: "state-acceptance-123",
  }), "accepted");
  assert.throws(() => workflow.transitionReporting("accepted", {
    type: "reject", stateResponseReference: "state-rejection-123",
  }), /Terminal/);
  assert.equal(workflow.transitionReporting("transmitted", {
    type: "reject", stateResponseReference: "state-rejection-123",
  }), "rejected");
  assert.throws(() => workflow.transitionReporting("queued", {
    type: "transmit", sentAt: "not-a-time", submissionReference: "submission-id-123",
  }), /Invalid/);
});

test("draft storage uses private non-exposed schema and deny-by-default RLS", () => {
  const sql = read("design/learner-storage-draft.sql");
  assert.match(sql, /DESIGN DRAFT ONLY/);
  assert.match(sql, /create schema if not exists firstcert_private/);
  assert.match(sql, /revoke all on schema firstcert_private from public, anon, authenticated/);
  const tables = [
    "course_versions", "learner_accounts", "enrollments", "lesson_reviews",
    "instruction_events", "exam_attempts", "provider_reporting", "audit_events",
  ];
  for (const table of tables) {
    assert.match(sql, new RegExp("create table if not exists firstcert_private\\." + table + "\\s*\\(", "i"));
    assert.match(sql, new RegExp("alter table firstcert_private\\." + table + " enable row level security", "i"));
  }
  assert.match(sql, /revoke all privileges on all tables in schema firstcert_private from public, anon, authenticated/);
  assert.match(sql, /references auth\.users\(id\)/);
  assert.match(sql, /state <> 'accepted'/);
  assert.doesNotMatch(sql, /grant .* (to anon|to authenticated)/i);
  assert.doesNotMatch(sql, /create policy .*using\s*\(\s*true\s*\)/i);
  assert.doesNotMatch(sql, /create schema if not exists public/);
  assert.doesNotMatch(sql, /security definer/i);
});

test("future authorization contract does not activate public enrollment or state issuance", () => {
  const app = read("app/page.tsx");
  const note = read("design/LEARNER-CONTRACT.md");
  assert.match(app, /No training, enrollment, certificate/);
  assert.match(note, /No Supabase project/);
  assert.match(note, /unapplied/i);
  assert.match(note, /independent regulatory approval/i);
  assert.doesNotMatch(read("lib/learner/lifecycle.ts"), /createCertificate|issuePermit|chargeCard/);
});

test("draft event evidence has invoker-only append restrictions including TRUNCATE", () => {
  const sql = read("design/learner-storage-draft.sql");
  const smoke = read("scripts/learner-db-smoke.mjs");
  assert.match(sql, /function firstcert_private\.reject_evidence_mutation\(\)/);
  assert.match(sql, /language plpgsql/);
  assert.match(sql, /set search_path = ''/);
  assert.match(sql, /revoke all privileges on function firstcert_private\.reject_evidence_mutation\(\)/);
  assert.match(sql, /fc_instruction_events_no_modify/);
  assert.match(sql, /fc_instruction_events_no_truncate/);
  assert.match(sql, /fc_audit_events_no_modify/);
  assert.match(sql, /fc_audit_events_no_truncate/);
  assert.match(sql, /before update or delete on firstcert_private\.instruction_events/);
  assert.match(sql, /before update or delete on firstcert_private\.audit_events/);
  assert.match(sql, /before truncate on firstcert_private\.instruction_events/);
  assert.match(sql, /before truncate on firstcert_private\.audit_events/);
  assert.doesNotMatch(sql, /security definer/);
  assert.match(smoke, /append-only update blocked/);
  assert.match(smoke, /append-only delete blocked/);
  assert.match(smoke, /append-only truncate blocked/);
  assert.match(smoke, /valid new instruction event can be appended/);
  assert.match(smoke, /valid new audit event can be appended/);
});
