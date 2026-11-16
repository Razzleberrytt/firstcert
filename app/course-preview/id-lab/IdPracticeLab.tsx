"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { COURSE_VERSION } from "../../../lib/course/curriculum";
import {
  ID_LAB_DATE, ID_LAB_VERSION, ID_PRACTICE_CASES,
  ageOnDate, expiredBeforeDate, gradeIdPracticeChoice,
} from "../../../lib/course/id-practice";

const STORAGE_KEY = "firstcert:fictional-id-lab:" + COURSE_VERSION + ":" + ID_LAB_VERSION;

export default function IdPracticeLab() {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const item = ID_PRACTICE_CASES[active];
  const response = revealed && selected !== null ? gradeIdPracticeChoice(item, selected) : null;
  const age = item.doc ? ageOnDate(item.doc.birthDate, ID_LAB_DATE) : null;
  const expired = item.doc ? expiredBeforeDate(item.doc.expirationDate, ID_LAB_DATE) : null;

  useEffect(() => {
    const restore = window.setTimeout(() => {
      try {
        const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
        if (Array.isArray(saved)) {
          const known = new Set(saved.filter((value): value is string => typeof value === "string"));
          setReviewed(ID_PRACTICE_CASES.filter(scenario => known.has(scenario.id)).map(s => s.id));
        }
      } catch { /* Optional reviewer-only browser state may be unavailable. */ }
      finally { setLoaded(true); }
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewed)); }
    catch { /* No training evidence depends on local browser state. */ }
  }, [loaded, reviewed]);

  function choose(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= ID_PRACTICE_CASES.length) return;
    setActive(index);
    setSelected(null);
    setRevealed(false);
  }

  function review() {
    if (selected === null || revealed) return;
    setRevealed(true);
    setReviewed(current => current.includes(item.id) ? current : [...current, item.id]);
  }

  const isLast = active === ID_PRACTICE_CASES.length - 1;

  return (
    <div className="id-lab">
      <section className="course-intro">
        <p className="eyebrow">Reviewer practice · {ID_LAB_VERSION}</p>
        <h1>Identification decision practice</h1>
        <p className="lead">Twelve fictional restaurant situations to practice checking age arithmetic,
          spotting document concerns, communicating refusals, and making appropriate management handoffs.</p>
        <div className="course-intro-links">
          <Link className="course-manual-link" href="/course-preview">← Back to lessons</Link>
          <Link className="course-manual-link" href="/course-preview/manual">Instructor manual</Link>
        </div>
        <div className="course-warning" role="note">
          <strong>TRAINING ONLY — NOT GOVERNMENT ID. NONCREDIT.</strong>
          All names and documents below are invented. These examples do not depict legally acceptable
          credentials, authorized state ID formats, actual patrons, or a complete Tennessee policy.
          Verify real accepted documents and rules with management and official TABC guidance.
          Never submit real identification or identifying information here.
        </div>
      </section>
      <div className="course-progress-panel">
        <div><strong>{reviewed.length} of {ID_PRACTICE_CASES.length} cases reviewed</strong>
          <span>Local, editable demonstration progress only</span></div>
        <progress value={reviewed.length} max={ID_PRACTICE_CASES.length}
          aria-label="Fictional identification cases reviewed" />
        <span>{Math.round(reviewed.length / ID_PRACTICE_CASES.length * 100)}%</span>
      </div>

      <div className="course-grid">
        <nav className="course-sidebar" aria-label="Fictional identification exercises">
          <h2>Choose a case</h2>
          {ID_PRACTICE_CASES.map((caseItem, index) => (
            <button type="button" key={caseItem.id}
              className={"course-nav-item" + (active === index ? " selected" : "")}
              aria-current={active === index ? "step" : undefined}
              onClick={() => choose(index)}>
              <span className="course-nav-number">{String(index+1).padStart(2,"0")}</span>
              <span><strong>{caseItem.title}</strong>
                <small>{reviewed.includes(caseItem.id) ? "Practiced" : "Not practiced"} · {caseItem.type}</small>
              </span>
            </button>
          ))}
        </nav>

        <section className="course-content" aria-live="polite">
          <article key={item.id}>
            <p className="eyebrow">Fictional case {active+1} of {ID_PRACTICE_CASES.length} · Exercise date: November 15, 2026</p>
            <h2>{item.title}</h2>
            {item.doc ? (
              <div className="id-lab-card" aria-label="Fictional, non-government demonstration card">
                <p className="id-lab-watermark">FICTIONAL TRAINING SAMPLE — NOT ID</p>
                <p className="id-lab-card-kind">{item.doc.presentation}</p>
                <div className="id-lab-card-details">
                  <span><strong>Sample name</strong>{item.doc.holder}</span>
                  <span><strong>Printed DOB</strong>{item.doc.birthDate}</span>
                  <span><strong>Printed expiry</strong>{item.doc.expirationDate}</span>
                </div>
                <p className="id-lab-visual-note"><strong>Illustrative visual observation:</strong> {item.doc.visualNote}</p>
                <div className="id-lab-math">
                  <span>Printed date implies age <strong>{age}</strong> on exercise date</span>
                  <span>Printed expiry: <strong>{expired ? "before exercise date" : "not yet passed"}</strong></span>
                </div>
              </div>
            ) : (
              <div className="id-lab-no-card"><strong>No document presented.</strong>
                Only the fictional guest&apos;s statements are available in this case.</div>
            )}
            <section className="course-exercise">
              <h3>Restaurant situation</h3>
              <p>{item.scene}</p>
            </section>
            <fieldset className="id-lab-decisions" disabled={revealed}>
              <legend>Which action is the most appropriate response?</legend>
              {item.choices.map((choice,index) => (
                <label className="course-answer" key={index}>
                  <input type="radio" name={"id-lab-"+item.id}
                    checked={selected===index}
                    onChange={() => setSelected(index)} />
                  <span>{choice}</span>
                </label>
              ))}
            </fieldset>
            {!revealed ?
              <button type="button" className="course-primary" disabled={selected === null}
                onClick={review}>Review the response</button> :
              <section className="id-lab-feedback" role="status">
                <h3>{response?.correct ? "Preferred response selected" : "Review the safer response"}</h3>
                <p><strong>About your selection:</strong> {response?.selectedFeedback}</p>
                {!response?.correct && <p><strong>Preferred response:</strong> {response?.preferredResponse}</p>}
                <p><strong>Remember:</strong> {response?.takeaway}</p>
                <p className="fine-print">This feedback is educational only, not a passing score or verified competence.</p>
              </section>}
            <div className="course-actions">
              <button type="button" className="course-secondary" disabled={active===0}
                onClick={() => choose(active-1)}>Previous case</button>
              {revealed && !isLast && <button type="button" className="course-primary"
                onClick={() => choose(active+1)}>Next case</button>}
              {revealed && isLast && <button type="button" className="course-primary"
                onClick={() => choose(0)}>Revisit the first case</button>}
            </div>
          </article>
        </section>
      </div>
      <footer className="course-footer">
        <p>All examples are fictional and deliberately not authentic identification templates.
          Printed dates and computed ages are teaching arithmetic only, not government verification.
          The private practice lab stores only which cases were reviewed locally in your browser.</p>
      </footer>
    </div>
  );
}
