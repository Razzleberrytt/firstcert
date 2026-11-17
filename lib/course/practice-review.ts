import { COURSE_LESSONS } from "./curriculum";
import { PRACTICE_QUESTIONS } from "./practice-exam";
import { feedbackForWrongChoice } from "./practice-distractor-feedback";

/**
 * Server-computed NONCREDIT remediation summary. This module never produces
 * a qualifying exam decision, durable attempt record, or practice grade receipt.
 * The private server returns this review only after a confirmed demo score. It must
 * never be imported by a client component.
 */
export type PracticeReviewQuestion = {
  id: string;
  lessonId: string;
  prompt: string;
  answerIndex: number;
  correctIndex: number;
  selectedAnswer: string;
  correctAnswer: string;
  explanation: string;
  wrongChoiceFeedback: string | null;
  correct: boolean;
};

export type PracticeReviewLesson = {
  lessonId: string;
  title: string;
  correct: number;
  total: number;
  needsReview: boolean;
  missedQuestionIds: string[];
};

export type PracticeReview = {
  ready: boolean;
  correct: number;
  total: number;
  missed: number;
  questions: readonly PracticeReviewQuestion[];
  lessons: readonly PracticeReviewLesson[];
};

export function buildPracticeReview(
  rawAnswers: Record<string, number | undefined>,
): PracticeReview {
  const ids = new Set(PRACTICE_QUESTIONS.map(q => q.id));
  const validAnswers = rawAnswers && typeof rawAnswers === "object" &&
    !Array.isArray(rawAnswers) &&
    Object.keys(rawAnswers).length === PRACTICE_QUESTIONS.length &&
    Object.keys(rawAnswers).every(id => ids.has(id)) &&
    PRACTICE_QUESTIONS.every(q =>
      Number.isInteger(rawAnswers[q.id]) &&
      (rawAnswers[q.id] as number) >= 0 &&
      (rawAnswers[q.id] as number) < q.options.length);
  if (!validAnswers) {
    return { ready: false, correct: 0, total: PRACTICE_QUESTIONS.length,
      missed: 0, questions: [], lessons: [] };
  }
  const questions = PRACTICE_QUESTIONS.map(q => {
    const answerIndex = rawAnswers[q.id] as number;
    return {
      id: q.id,
      lessonId: q.lessonId,
      prompt: q.prompt,
      answerIndex,
      correctIndex: q.correctIndex,
      selectedAnswer: q.options[answerIndex],
      correctAnswer: q.options[q.correctIndex],
      explanation: q.explanation,
      wrongChoiceFeedback: answerIndex === q.correctIndex ? null :
        feedbackForWrongChoice(q.id, answerIndex),
      correct: answerIndex === q.correctIndex,
    };
  });
  const lessons = COURSE_LESSONS.map(lesson => {
    const items = questions.filter(q => q.lessonId === lesson.id);
    const wrong = items.filter(q => !q.correct);
    return {
      lessonId: lesson.id,
      title: lesson.title,
      correct: items.length - wrong.length,
      total: items.length,
      needsReview: wrong.length > 0,
      missedQuestionIds: wrong.map(q => q.id),
    };
  });
  const correct = questions.filter(q => q.correct).length;
  return { ready: true, correct, total: questions.length,
    missed: questions.length - correct, questions, lessons };
}

