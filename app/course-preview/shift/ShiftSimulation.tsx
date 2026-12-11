"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { replayShift } from "../../../lib/course/shift-simulation";

export default function ShiftSimulation() {
  const [history, setHistory] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const run = replayShift(history);
  const current = run.node;
  const previousLength = useRef(history.length);
  useEffect(() => {
    if (previousLength.current !== history.length) {
      previousLength.current = history.length;
      heading.current?.focus();
    }
  }, [history.length]);
  return (
    <div className="decision-lab">
      <div className="course-intro">
        <p className="eyebrow">Private noncredit simulation</p>
        <h1>One busy restaurant shift</h1>
        <p>Four connected decisions. Your choices determine what happens next.</p>
        <Link href="/course-preview/lab" className="course-manual-link">Return to the service decision lab</Link>
        <p className="course-warning" role="note">Fictional reviewer practice only. No state credit, official assessment or attendance record.</p>
      </div>
      <section className="course-content" aria-label="Shift simulation">
        <progress value={history.length} max={4} aria-label="Shift decisions completed" />
        {current ? (
          <>
            <h2 ref={heading} tabIndex={-1} className="course-focus-heading">Decision {history.length + 1} of 4</h2>
            <p>{current.situation}</p>
            <fieldset disabled={revealed}>
              <legend>{current.prompt}</legend>
              {current.choices.map((choice, i) => (
                <label className="course-answer" key={i}>
                  <input type="radio" name="shift-decision" checked={selected === i} onChange={() => setSelected(i)} />
                  <span>{choice.label}</span>
                </label>
              ))}
            </fieldset>
            {revealed && selected !== null ? (
              <>
                <div role="status" className="decision-feedback">
                  <p><strong>{current.choices[selected].preferred ? "Preferred response" : "Review this choice"}</strong></p>
                  <p>{current.choices[selected].feedback}</p>
                </div>
                <button type="button" className="course-primary" onClick={() => {
                  setHistory(h => [...h, selected]); setSelected(null); setRevealed(false);
                }}>{history.length === 3 ? "Finish shift" : "Continue shift"}</button>
              </>
            ) : (
              <button type="button" className="course-primary" disabled={selected === null} onClick={() => setRevealed(true)}>Check decision</button>
            )}
          </>
        ) : (
          <>
            <h2 ref={heading} tabIndex={-1} className="course-focus-heading">Shift reviewed: {run.preferredCount} of 4 preferred responses</h2>
            <ol>
              {run.decisions.map((item, i) => (
                <li key={i} className="course-section">
                  <p><strong>{item.prompt}</strong></p>
                  <p>Your response: {item.selected.label}</p>
                  <p>{item.selected.feedback}</p>
                  {!item.selected.preferred && <p><strong>Preferred response:</strong> {item.preferred.label}</p>}
                </li>
              ))}
            </ol>
            <p className="fine-print">This is formative feedback only. Responses are not saved or transmitted.</p>
            <button type="button" className="course-secondary" onClick={() => { setHistory([]); setSelected(null); setRevealed(false); }}>Try a different path</button>
          </>
        )}
      </section>
    </div>
  );
}
