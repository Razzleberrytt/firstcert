/**
 * Browser-safe question projection contract for the private NONCREDIT reviewer quiz.
 * Do not import the question bank, correct answer indices, or explanations here.
 */
export type PresentedPracticeQuestion = {
  id: string;
  lessonId: string;
  prompt: string;
  options: readonly string[];
};

export const PRACTICE_PASS_PERCENT = 70;

export function unansweredPracticePositions(
  rawAnswers: Record<string, number | undefined>,
  questions: readonly PresentedPracticeQuestion[],
): number[] {
  return questions.flatMap((question, index) =>
    Number.isInteger(rawAnswers[question.id]) &&
    (rawAnswers[question.id] as number) >= 0 &&
    (rawAnswers[question.id] as number) < question.options.length
      ? [] : [index]);
}
