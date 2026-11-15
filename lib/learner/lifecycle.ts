/**
 * FirstCert future learner workflow contract.
 *
 * NO ROUTE OR DATABASE WRITES USE THIS YET. The current private preview is
 * deliberately not connected. Caller-supplied "evidence" is not authoritative:
 * future production handlers MUST resolve references against trusted,
 * server-owned records under a transaction before calling these functions.
 */

export type EnrollmentState =
  | "draft"
  | "enrolled"
  | "in_progress"
  | "review_required"
  | "course_completion_verified"
  | "voided";

export type ReportingState =
  | "not_queued"
  | "queued"
  | "transmitted"
  | "accepted"
  | "rejected"
  | "manual_review";

export type ProgramApproval = {
  state: "draft" | "submitted_for_review" | "authorized" | "retired";
  courseVersion: string;
  providerApprovalReference?: string;
  curriculumApprovalReference?: string;
  deliveryModelReference?: string;
  instructorPolicyReference?: string;
  examinationPolicyReference?: string;
  reportingProtocolReference?: string;
  verifiedAgainstOfficialRecordAt?: string;
};

export type CompletionEvidence = {
  learnerId: string;
  courseVersion: string;
  enrollmentId: string;
  identityVerificationReference?: string;
  supervisedInstructionEvidenceReference?: string;
  attendanceValidationReference?: string;
  approvedInstructorReference?: string;
  verifiedExamAttemptReference?: string;
  examOutcome?: "passed" | "failed" | "pending" | "invalidated";
  independentHumanReviewReference?: string;
};

export type GateEvaluation = {
  allowed: boolean;
  blockers: readonly string[];
};

function evidenceReference(value: unknown): value is string {
  return typeof value === "string" && value.trim().length >= 8 && value.trim().length <= 512;
}

function validTime(value: string | undefined) {
  if (!value) return false;
  const millis = Date.parse(value);
  return Number.isFinite(millis) && millis <= Date.now();
}

/** A whitelist, not a declaration of actual state authorization. */
export function evaluateProgramApproval(
  courseVersion: string,
  approval: ProgramApproval | undefined,
): GateEvaluation {
  const blockers: string[] = [];
  if (!approval) return { allowed: false, blockers: ["No official approval record"] };
  if (approval.state !== "authorized") blockers.push("Program is not marked authorized");
  if (!courseVersion || approval.courseVersion !== courseVersion) {
    blockers.push("Course version does not match approval");
  }
  const refs = [
    ["Provider authorization", approval.providerApprovalReference],
    ["Curriculum authorization", approval.curriculumApprovalReference],
    ["Delivery model authorization", approval.deliveryModelReference],
    ["Instructor/supervision policy", approval.instructorPolicyReference],
    ["Examination policy", approval.examinationPolicyReference],
    ["Reporting procedure", approval.reportingProtocolReference],
  ] as const;
  for (const [label, reference] of refs) {
    if (!evidenceReference(reference)) blockers.push(label + " reference missing");
  }
  if (!validTime(approval.verifiedAgainstOfficialRecordAt)) {
    blockers.push("Dated official-record verification missing");
  }
  return { allowed: blockers.length === 0, blockers };
}

/**
 * Intended for a future trusted service, NEVER for a browser-controlled
 * certification decision. It prevents a course completion from being inferred
 * from a practice score or checked lesson alone.
 */
export function evaluateCompletion(
  approval: ProgramApproval | undefined,
  evidence: CompletionEvidence,
): GateEvaluation {
  const blockers = [...evaluateProgramApproval(evidence.courseVersion, approval).blockers];
  const refs = [
    ["Identity verification", evidence.identityVerificationReference],
    ["Supervised instruction", evidence.supervisedInstructionEvidenceReference],
    ["Attendance validation", evidence.attendanceValidationReference],
    ["Approved instructor", evidence.approvedInstructorReference],
    ["Qualifying examination attempt", evidence.verifiedExamAttemptReference],
    ["Independent human review", evidence.independentHumanReviewReference],
  ] as const;
  for (const [label, reference] of refs) {
    if (!evidenceReference(reference)) blockers.push(label + " evidence missing");
  }
  if (!evidenceReference(evidence.learnerId) || !evidenceReference(evidence.enrollmentId)) {
    blockers.push("Enrollment/learner identity missing");
  }
  if (evidence.examOutcome !== "passed") blockers.push("Qualifying examination not passed");
  return { allowed: blockers.length === 0, blockers };
}

export type EnrollmentEvent =
  | { type: "enroll" }
  | { type: "start_instruction" }
  | { type: "send_for_review" }
  | { type: "verify_course_completion"; evidence: CompletionEvidence }
  | { type: "void"; reasonReference: string };

export function transitionEnrollment(
  current: EnrollmentState,
  event: EnrollmentEvent,
  approval: ProgramApproval | undefined,
  courseVersion: string,
): EnrollmentState {
  if (current === "voided" || current === "course_completion_verified") {
    throw new Error("Terminal enrollment state cannot be changed");
  }
  if (event.type === "void") {
    if (!evidenceReference(event.reasonReference)) throw new Error("Voiding requires a reason reference");
    return "voided";
  }
  const ready = evaluateProgramApproval(courseVersion, approval);
  if (!ready.allowed) throw new Error("Regulatory gate blocked: " + ready.blockers.join("; "));
  if (event.type === "enroll" && current === "draft") return "enrolled";
  if (event.type === "start_instruction" && current === "enrolled") return "in_progress";
  if (event.type === "send_for_review" && current === "in_progress") return "review_required";
  if (event.type === "verify_course_completion" && current === "review_required") {
    if (event.evidence.courseVersion !== courseVersion) {
      throw new Error("Wrong course version in completion evidence");
    }
    const verdict = evaluateCompletion(approval, event.evidence);
    if (!verdict.allowed) throw new Error("Completion gate blocked: " + verdict.blockers.join("; "));
    return "course_completion_verified";
  }
  throw new Error("Invalid enrollment state transition");
}

export type ReportingEvent =
  | { type: "queue"; enrollmentState: EnrollmentState; reportingProcedureReference: string }
  | { type: "transmit"; sentAt: string; submissionReference: string }
  | { type: "acknowledge"; acceptedAt: string; stateReceiptReference: string }
  | { type: "reject"; stateResponseReference: string }
  | { type: "needs_manual_review"; reasonReference: string };

export function transitionReporting(
  current: ReportingState,
  event: ReportingEvent,
): ReportingState {
  if (current === "accepted" || current === "rejected") {
    throw new Error("Terminal reporting state cannot be changed");
  }
  switch (event.type) {
    case "queue":
      if (current === "not_queued" &&
          event.enrollmentState === "course_completion_verified" &&
          evidenceReference(event.reportingProcedureReference)) return "queued";
      break;
    case "transmit":
      if (current === "queued" && validTime(event.sentAt) &&
          evidenceReference(event.submissionReference)) return "transmitted";
      break;
    case "acknowledge":
      if (current === "transmitted" && validTime(event.acceptedAt) &&
          evidenceReference(event.stateReceiptReference)) return "accepted";
      break;
    case "reject":
      if (current === "transmitted" && evidenceReference(event.stateResponseReference)) {
        return "rejected";
      }
      break;
    case "needs_manual_review":
      if (current !== "not_queued" && evidenceReference(event.reasonReference)) {
        return "manual_review";
      }
      break;
  }
  throw new Error("Invalid provider-reporting transition");
}
