import type { PracticeReview } from "./practice-review";

export type RemediationExercise = {
  prompt: string;
  options: readonly [string, string, string];
  preferred: 0 | 1 | 2;
  feedback: string;
};

// Independent formative exercises, not items from the graded question bank.
export const REMEDIATION_EXERCISES: Readonly<Record<string, readonly [RemediationExercise, RemediationExercise]>> = {
  responsibility: [
    { prompt: "A coworker shows a screenshot of a training result before their first shift. What should you verify?", options: ["The screenshot's color scheme", "Actual authorization and eligible duties with management", "Whether the coworker has worked at another restaurant"], preferred: 1, feedback: "Training and actual authorization are separate. Verify status before assigning regulated duties." },
    { prompt: "The manager asks whether a transmission log establishes state acceptance.", options: ["No; acceptance requires distinct evidence", "Yes, if the timestamp is recent", "Yes, if the learner paid"], preferred: 0, feedback: "A transmission attempt is not confirmation of acceptance or permit issuance." },
  ],
  bac: [
    { prompt: "A guest switches from small beers to large strong cocktails. What changes?", options: ["Nothing if the number of glasses stays constant", "The guest's exact BAC can now be calculated", "The amount of alcohol per glass may differ substantially"], preferred: 2, feedback: "Drink volume and strength matter; glass count cannot establish sobriety." },
    { prompt: "A guest stops drinking but becomes more confused shortly afterward.", options: ["Stopping guarantees immediate recovery", "Previously consumed alcohol may still be absorbed; assess the risk", "Food would instantly reverse impairment"], preferred: 1, feedback: "Absorption may continue after drinking stops. Observe safety concerns rather than assuming recovery." },
  ],
  impairment: [
    { prompt: "A guest becomes difficult to wake and has irregular breathing.", options: ["Call 911 promptly and follow dispatcher instructions", "Finish the check before deciding", "Wait for the guest to sleep"], preferred: 0, feedback: "Abnormal breathing and reduced responsiveness warrant emergency assistance." },
    { prompt: "A guest's movement is unusual and a companion mentions a disability.", options: ["Require a diagnosis", "Announce intoxication to coworkers", "Use objective observations and seek management support without diagnosing"], preferred: 2, feedback: "Treat guests respectfully and base safety decisions on observations, not stereotypes." },
  ],
  identification: [
    { prompt: "A guest presents an image of identification that you cannot validate under the venue policy.", options: ["Accept it if a friend agrees", "Pause alcohol service and consult management about acceptable proof", "Accept it if the order is small"], preferred: 1, feedback: "Neither appearance nor a small order replaces required acceptable identification." },
    { prompt: "An identified adult intends to share alcohol with someone whose age is unresolved.", options: ["Address the recipient's age concern before alcohol is provided", "Check only the person paying", "Let the group decide"], preferred: 0, feedback: "The payer's identification does not establish another recipient's eligibility." },
  ],
  monitoring: [
    { prompt: "A guest arrives from elsewhere and immediately orders a strong drink while stumbling.", options: ["Assume the guest has consumed no alcohol", "Wait for a dramatic incident", "Observe the risk, pause the order and involve management"], preferred: 2, feedback: "Previous consumption and observed conduct matter even before the first sale at your venue." },
    { prompt: "A guest moves to a different section after a refusal.", options: ["Treat the move as a new service decision without context", "Inform the incoming team of the observations and refusal", "Remove the earlier record"], preferred: 1, feedback: "A factual handoff supports consistent safety decisions across sections." },
  ],
  refusal: [
    { prompt: "A guest demands another alcoholic drink after you have refused service.", options: ["State the boundary calmly and involve management", "Make a personal accusation", "Serve if the guest promises not to drive"], preferred: 0, feedback: "A concise boundary, alternatives and manager support are safer than arguments or promises." },
    { prompt: "A guest refuses a suggested sober ride and becomes threatening.", options: ["Physically block their departure", "Offer another drink", "Prioritize safety, summon appropriate support and escalate imminent danger"], preferred: 2, feedback: "Avoid unsafe physical confrontation; match escalation to the immediate risk." },
  ],
  tennessee: [
    { prompt: "Two published official sources give conflicting instructions.", options: ["Choose whichever is easiest", "Preserve the conflict and seek authoritative clarification", "Publish both as confirmed requirements"], preferred: 1, feedback: "Conflicting guidance requires resolution before a compliance claim." },
    { prompt: "A private demonstration shows a passing practice score.", options: ["Treat it as a state permit", "Treat it as approved attendance", "Treat it as internal noncredit feedback only"], preferred: 2, feedback: "The preview does not establish regulatory authorization, verified attendance or official completion." },
  ],
  scenarios: [
    { prompt: "One guest lacks acceptable proof of age while another becomes unresponsive.", options: ["Call 911 for the emergency and maintain the separate age safeguards", "Resolve every payment first", "Serve the group while waiting"], preferred: 0, feedback: "Emergency care takes priority, while other service safeguards remain in effect." },
    { prompt: "A coworker wants to reverse your refusal because a guest complained.", options: ["Restart service to avoid a complaint", "Share the observed facts and coordinate with management", "Ask the guest to determine whether service is safe"], preferred: 1, feedback: "A coordinated, evidence-based response protects guests and staff." },
  ],
};

export function targetedRemediation(review: Pick<PracticeReview, "ready" | "lessons">) {
  if (!review.ready) return [];
  return review.lessons
    .filter(lesson => lesson.needsReview && lesson.total > lesson.correct && Object.hasOwn(REMEDIATION_EXERCISES, lesson.lessonId))
    .map(lesson => ({ lessonId: lesson.lessonId, title: lesson.title, missed: lesson.total - lesson.correct,
      exercises: REMEDIATION_EXERCISES[lesson.lessonId] }))
    .sort((a, b) => b.missed - a.missed);
}
