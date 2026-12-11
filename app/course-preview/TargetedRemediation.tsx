"use client";

import { useState } from "react";
import type { PracticeReview } from "../../lib/course/practice-review";
import { targetedRemediation, type RemediationExercise } from "../../lib/course/targeted-remediation";

function Exercise({ exercise, id }: { exercise: RemediationExercise; id: string }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  return (
    <div className="course-section">
      <fieldset disabled={checked}>
        <legend>{exercise.prompt}</legend>
        {exercise.options.map((option, index) => (
          <label key={option} className="course-answer">
            <input type="radio" name={id} checked={choice === index} onChange={() => setChoice(index)} />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      {checked ? (
        <>
          <div role="status">
            <p><strong>{choice === exercise.preferred ? "Preferred response selected" : "Needs another look"}</strong></p>
            {choice !== exercise.preferred && <p>Preferred response: {exercise.options[exercise.preferred]}</p>}
            <p>{exercise.feedback}</p>
          </div>
          <button type="button" className="course-secondary" onClick={() => { setChoice(null); setChecked(false); }}>Retry this exercise</button>
        </>
      ) : (
        <button type="button" className="course-secondary" disabled={choice === null} onClick={() => setChecked(true)}>Check this exercise</button>
      )}
    </div>
  );
}

export default function TargetedRemediation({ review }: { review: PracticeReview }) {
  const topics = targetedRemediation(review);
  if (!topics.length) return null;
  return (
    <section className="course-remediation" aria-labelledby="targeted-practice-title">
      <h4 id="targeted-practice-title">Practice your weaker topics</h4>
      <p>Start with the topics where you missed the most questions. These separate learning exercises do not change your practice score or use another attempt. Responses stay in this view only.</p>
      {topics.map(topic => (
        <details key={topic.lessonId} className="course-section">
          <summary>{topic.title} — {topic.missed} missed · 2 exercises</summary>
          {topic.exercises.map((exercise, index) => <Exercise key={index} exercise={exercise} id={"remediation-" + topic.lessonId + "-" + index} />)}
        </details>
      ))}
    </section>
  );
}
