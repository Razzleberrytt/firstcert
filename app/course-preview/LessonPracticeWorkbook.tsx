"use client";

import { useState } from "react";
import { FACILITATOR_GUIDES } from "../../lib/course/facilitator-guides";

export default function LessonPracticeWorkbook({ lessonId }: { lessonId: string }) {
  const guide = FACILITATOR_GUIDES.find((item) => item.lessonId === lessonId);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  if (!guide) return null;

  return (
    <section className="facilitator-workbook" aria-label="Guided lesson practice">
      <p className="eyebrow">Guided practice · Noncredit instructor draft</p>
      <h3>Work through the decisions</h3>
      <p>Read each exercise, think through your response and compare it with the example. If your answer
        differs, explain why. These private notes never leave this browser session and do not establish course attendance.</p>

      <div className="facilitator-warmup">
        <h4>Opening question</h4>
        <p>{guide.warmup}</p>
      </div>

      <details className="facilitator-section">
        <summary>Guided demonstration: {guide.demonstration.title}</summary>
        <p>{guide.demonstration.setup}</p>
        <ol>{guide.demonstration.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
        <p><strong>Debrief:</strong> {guide.demonstration.debrief}</p>
      </details>

      <h4>Practice two workplace conversations</h4>
      {guide.roleplays.map((roleplay, index) => {
        const key = lessonId + "-roleplay-" + index;
        return (
          <details className="facilitator-section" key={roleplay.title}>
            <summary>Role-play {index + 1}: {roleplay.title}</summary>
            <p><strong>Roles:</strong> {roleplay.roles.join(" and ")}</p>
            <p><strong>Situation:</strong> {roleplay.scene}</p>
            <blockquote>{roleplay.opening}</blockquote>
            <p><strong>What changes:</strong> {roleplay.escalation}</p>
            <label className="facilitator-response" htmlFor={key}>Draft your response before viewing the guide</label>
            <textarea id={key} rows={3} value={drafts[key] || ""}
              onChange={(event) => setDrafts((current) => ({ ...current, [key]: event.target.value.slice(0, 2000) }))}
              maxLength={2000}
              placeholder="What would you say or do, and when would you involve management?" />
            <details className="facilitator-answer">
              <summary>Compare with suggested response</summary>
              <p>{roleplay.modelResponse}</p>
              <strong>Reflection questions</strong>
              <ol>{roleplay.debriefQuestions.map((q, i) => <li key={i}>{q}</li>)}</ol>
            </details>
          </details>
        );
      })}

      <div className="facilitator-myths">
        <h4>Check three common misunderstandings</h4>
        {guide.misconceptions.map((myth, index) => (
          <details key={index} className="facilitator-section">
            <summary>Claim: {myth.claim}</summary>
            <p><strong>Correction:</strong> {myth.correction}</p>
          </details>
        ))}
      </div>

      <p className="fine-print">The examples and role-plays are original educational drafts.
        There is no verified instructor supervision, student identity or counted instructional time.</p>
    </section>
  );
}
