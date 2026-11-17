/**
 * Editor-only notes about improved private noncredit distractors. These are
 * authoring intentions, NOT expert review or psychometric item validation.
 * This module must never be used to grade learners.
 */
import type { PracticeQuestion } from "./practice-exam";

export type ItemRevision = {
  questionId: string;
  originalProblem: string;
  intendedImprovement: string;
};

export const DISTRACTOR_REVISION_DATE = "2026-11-16";
export const DISTRACTOR_REVISIONS: readonly ItemRevision[] = [
  { questionId: "R01", originalProblem: "Distractors were unrelated to the actual state-versus-provider decision.", intendedImprovement: "Distinguish state permit issuance from certified provider, employer and instructor roles." },
  { questionId: "R03", originalProblem: "Several alternatives were overtly absurd rather than tempting administrative misconceptions.", intendedImprovement: "Contrast the statutory safety purpose with plausible-but-incorrect provider and pricing objectives." },
  { questionId: "R04", originalProblem: "The original wrong options were implausible and mostly unrelated to license decisions.", intendedImprovement: "Test a manager's location-specific license verification against assumptions based on other locations." },
  { questionId: "B02", originalProblem: "Wrong options were exaggerated enough to reveal the key without understanding absorption.", intendedImprovement: "Separate slowed absorption from elimination and assumed safe drink thresholds." },
  { questionId: "B03", originalProblem: "Three alternatives were absolute and easily discarded on wording alone.", intendedImprovement: "Test delayed absorption rather than water or a presumed universal clearance rate." },
  { questionId: "I02", originalProblem: "The original distractors relied on openly abusive or evasive responses.", intendedImprovement: "Test impartial observation against disclosure demands and assumptions about disability or tab totals." },
  { questionId: "I03", originalProblem: "Wrong options claimed impossible neutralization or guaranteed alertness.", intendedImprovement: "Distinguish real interaction risk from medicine-legal-status and tolerance misconceptions." },
  { questionId: "D03", originalProblem: "Several distractors invoked visibly irrelevant credit or beverage data.", intendedImprovement: "Contrast a complete document/person check with incomplete photo, birth-date, and card checks." },
  { questionId: "M01", originalProblem: "Timing alternatives were extreme or unrelated to the venue interaction.", intendedImprovement: "Test observation at first contact against later beverage-delivery and coworker triggers." },
  { questionId: "M02", originalProblem: "Original alternatives were obviously unrelated to drink counting.", intendedImprovement: "Assess the limits of onsite drink counts, prior consumption and bartender communication." },
  { questionId: "M03", originalProblem: "Prior distractors were implausibly negligent and failed to distinguish communication timing.", intendedImprovement: "Contrast immediate factual handoff against delays, guest self-report, and end-of-shift-only notes." },
  { questionId: "M04", originalProblem: "The previous wrong choices were caricatures of harmful service.", intendedImprovement: "Require action on early risk, distinguishing safer options from delayed or delegated intervention." },
  { questionId: "F01", originalProblem: "Correct refusal wording was uniquely professional while wrong replies were extreme.", intendedImprovement: "Contrast a clear boundary with bargaining, unsupported diagnosis and delaying a refusal." },
  { questionId: "F03", originalProblem: "Earlier alternatives were too blatantly dangerous or insulting.", intendedImprovement: "Contrast immediate self-protection against waiting alone, serving to appease, and blocking the guest." },
  { questionId: "S02", originalProblem: "Original alternatives were barely comparable to the handoff objective.", intendedImprovement: "Test factual second-bartender and manager handoff against independent reassessment and delayed documentation." },
];

/** Mechanical checks only: no automated rule proves that an item is fair or valid. */
export function practiceQuestionQuality(questions: readonly PracticeQuestion[]) {
  const allIds = new Set(questions.map(q => q.id));
  const revisedIds = new Set(DISTRACTOR_REVISIONS.map(q => q.questionId));
  const keyPositionCounts = [0, 1, 2, 3].map(index =>
    questions.filter(q => q.correctIndex === index).length);
  const structuralProblems: string[] = [];
  if (questions.length !== 40 || allIds.size !== questions.length) {
    structuralProblems.push("Practice bank size or question ID uniqueness changed");
  }
  if (DISTRACTOR_REVISIONS.length !== 15 || revisedIds.size !== 15 ||
      DISTRACTOR_REVISIONS.some(item => !allIds.has(item.questionId) ||
        item.originalProblem.trim().length < 35 ||
        item.intendedImprovement.trim().length < 35)) {
    structuralProblems.push("A distractor revision no longer matches a valid question");
  }
  for (const q of questions) {
    const normalized = q.options.map(opt => opt.toLowerCase().trim().replace(/\s+/g, " "));
    if (normalized.length !== 4 || new Set(normalized).size !== 4 ||
        normalized.some(opt => opt.length === 0) ||
        !Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3 ||
        q.prompt.trim().length < 15 || q.explanation.trim().length < 25) {
      structuralProblems.push("Missing, duplicate, or malformed question content: " + q.id);
    }
  }
  // A minimum prevents the previous 25/40 B-key concentration from returning.
  // Balanced keys reduce one superficial guessing cue; this is NOT item validity.
  if (keyPositionCounts.some(count => count < 7 || count > 14)) {
    structuralProblems.push("Practice key positions are heavily concentrated");
  }
  return {
    totalQuestions: questions.length,
    revisedQuestionCount: DISTRACTOR_REVISIONS.length,
    unchangedQuestionCount: questions.length - DISTRACTOR_REVISIONS.length,
    keyPositionCounts,
    structuralProblems,
    revisions: DISTRACTOR_REVISIONS.map(item => ({
      ...item,
      prompt: questions.find(q => q.id === item.questionId)?.prompt ?? null,
    })),
    expertItemReviewCompleted: false as const,
    independentlyValidated: false as const,
    scoringChanged: false as const,
    reviewerNote: "Distribution and structure are mechanical checks; expert review is required for every item.",
  };
}
