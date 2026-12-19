/**
 * Learner-facing reflection prompts for the private, noncredit workbook.
 * Prompts are for practice and editorial review; they are not scored or validated.
 */
export const LEARNER_WORKBOOK_REFLECTION: Readonly<Record<string, readonly [string, string]>> = {
  responsibility: [
    "How are an approved course-completion record, a TABC-issued permit, and an employer's service policy different?",
    "Who can verify the workplace's license conditions and an employee's current permit status?",
  ],
  bac: [
    "Why can neither a drink count nor clear speech establish that another sale is safe?",
    "What observable change could you share with management, and what would you avoid calculating or promising?",
  ],
  impairment: [
    "Which specific behavior would you report to management without guessing at a diagnosis?",
    "What emergency signs mean you should call 911 rather than treat the situation as a routine service refusal?",
  ],
  identification: [
    "Which document features would you compare with the person presenting it?",
    "If you cannot establish age or acceptable identification under the venue's policy, what is your next step?",
  ],
  monitoring: [
    "What changes could prompt an early intervention before a situation becomes a crisis?",
    "What observable facts belong in a shift handoff, and what assumptions should you leave out?",
  ],
  refusal: [
    "Write one calm, clear refusal that offers a safe alternative without accusing or diagnosing the guest.",
    "When would you involve a manager, coworker, security, or emergency help?",
  ],
  tennessee: [
    "Which Tennessee program questions remain unresolved and must be confirmed through official review?",
    "Why should course completion, provider reporting, exam result, and permit issuance be tracked as separate events?",
  ],
  scenarios: [
    "How can you combine age checks, ongoing observation, refusal, and team communication during a busy shift?",
    "What new facts could change your response, and what should you ask a manager to verify?",
  ],
};
