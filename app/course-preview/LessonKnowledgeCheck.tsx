"use client";

import { useEffect, useRef, useState } from "react";
import { gradeLessonCheck, LESSON_CHECKS } from "../../lib/course/lesson-checks";

type Props = {
  lessonId: string;
  passed: boolean;
  onPass: () => void;
};

export default function LessonKnowledgeCheck({ lessonId, passed, onPass }: Props) {
  const check = LESSON_CHECKS.find((entry) => entry.lessonId === lessonId);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const firstChoiceRef = useRef<HTMLInputElement>(null);
  const completedReview = useRef(false);
  useEffect(() => {
    if (checked) {
      completedReview.current = true;
      feedbackRef.current?.focus();
    } else if (completedReview.current && !passed) {
      // A retry re-enables radios; do not leave focus on a replaced button.
      firstChoiceRef.current?.focus();
      completedReview.current = false;
    }
  }, [checked, passed]);

  if (!check) return null;
  const result = checked ? gradeLessonCheck(lessonId, answers) : null;
  const answered = check.questions.filter((q) => Number.isInteger(answers[q.id])).length;

  function evaluate() {
    if (passed || checked || answered !== check!.questions.length) return;
    const result = gradeLessonCheck(lessonId, answers);
    if (!result.complete) return;
    setChecked(true);
    if (result.passed) onPass();
  }

  return (
    <section className="course-knowledge-check" aria-labelledby={"knowledge-" + lessonId}>
      <p className="eyebrow">Active learning · 3 noncredit questions</p>
      <h3 id={"knowledge-" + lessonId}>Lesson understanding check</h3>
      <p>Choose one answer per question. Review any errors and retry until all three are correct.
        This is a formative teaching activity, not verified attendance or a TABC examination.</p>

      {passed ? (
        <p className="knowledge-pass course-focus-target" tabIndex={-1} ref={feedbackRef}>All three lesson questions were answered correctly. You can mark this draft lesson reviewed below.</p>
      ) : (
        <>
          {check.questions.map((question, index) => (
            <fieldset className="knowledge-question" key={question.id} disabled={checked}>
              <legend>{index + 1}. {question.prompt}</legend>
              {question.options.map((choice, choiceIndex) => (
                <label className="course-answer" key={choiceIndex}>
                  <input type="radio" name={question.id} ref={index === 0 && choiceIndex === 0 ? firstChoiceRef : undefined} checked={answers[question.id] === choiceIndex}
                    onChange={() => setAnswers((current) => ({ ...current, [question.id]: choiceIndex }))} />
                  <span>{choice}</span>
                </label>
              ))}
              {result && (
                <p className={answers[question.id] === question.correctIndex ? "knowledge-correct" : "knowledge-incorrect"}>
                  <strong>{answers[question.id] === question.correctIndex ? "Correct. " : "Review needed. "}</strong>
                  {question.explanation}
                  {answers[question.id] !== question.correctIndex && <>
                    {" "}<strong>Preferred answer:</strong> {question.options[question.correctIndex]}
                  </>}
                </p>
              )}
            </fieldset>
          ))}
          <div className="course-actions">
            {!checked ? (
              <button type="button" className="course-primary" disabled={answered !== check.questions.length}
                onClick={evaluate}>Review these {check.questions.length} answers</button>
            ) : (
              <button type="button" className="course-secondary"
                onClick={() => setChecked(false)}>Try again after reviewing</button>
            )}
          </div>
          {result && <p ref={feedbackRef} tabIndex={-1} className="course-focus-target">Correct responses: {result.correct}/{result.total}.
            {result.passed ? " Lesson check complete." : " Revisit the explanations and try again."}</p>}
        </>
      )}
    </section>
  );
}
