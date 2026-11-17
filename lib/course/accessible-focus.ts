/**
 * Pure, NONCREDIT focus destination for the private teaching preview.
 * A stable key ensures typing and radio selections do not move focus.
 * This controls reader orientation only; it is not an attendance signal.
 */
export type CourseFocusState = {
  selectedId: string;
  examStarted: boolean;
  feedback: boolean;
  hasResult: boolean;
  questionIndex: number;
};

export function courseFocusKey(state: CourseFocusState): string {
  if (state.selectedId !== "practice") return "lesson:" + state.selectedId;
  if (state.feedback && state.hasResult) return "results";
  if (state.examStarted) return "question:" + state.questionIndex;
  return "practice";
}
