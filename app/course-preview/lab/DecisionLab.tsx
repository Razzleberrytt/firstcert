"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { COURSE_VERSION } from "../../../lib/course/curriculum";
import { COURSE_SCENARIOS, gradeScenarioChoice, SCENARIO_DECISION_COUNT, summarizeScenario } from "../../../lib/course/decision-lab";

import { resolveScenarioBranch, SCENARIO_BRANCHES } from "../../../lib/course/scenario-branches";
import { SCENARIO_CONVERSATIONS } from "../../../lib/course/scenario-conversations";

const STORE_KEY = "firstcert:decision-lab:" + COURSE_VERSION;
const MAX_SAVED_IDS = COURSE_SCENARIOS.length;

export default function DecisionLab() {
  const [active, setActive] = useState(0);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const [selections, setSelections] = useState<number[]>([]);
  const recapHeading = useRef<HTMLHeadingElement>(null);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { scenario, consequence } = resolveScenarioBranch(COURSE_SCENARIOS[active], selections[0]);
  const decision = scenario.decisions[step];

  useEffect(() => {
    const restore = window.setTimeout(() => {
      try {
        const stored: unknown = JSON.parse(window.localStorage.getItem(STORE_KEY) || "null");
        if (Array.isArray(stored)) {
          const ids = new Set(stored.filter((v): v is string => typeof v === "string"));
          setReviewed(COURSE_SCENARIOS.filter((s) => ids.has(s.id)).map((s) => s.id).slice(0, MAX_SAVED_IDS));
        }
      } catch {
        // Optional local preview state may be unavailable.
      } finally {
        setLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(STORE_KEY, JSON.stringify(reviewed)); } catch { /* no local storage */ }
  }, [reviewed, loaded]);

  const outcome = revealed && selected !== null ? gradeScenarioChoice(decision, selected) : null;

  const recap = finished ? summarizeScenario(scenario, selections) : null;

  useEffect(() => {
    if (finished) recapHeading.current?.focus();
  }, [finished]);

  function chooseScenario(index: number) {
    setActive(index);
    setStep(0);
    setSelected(null);
    setRevealed(false);
    setFinished(false);
    setSelections([]);
  }

  function evaluate() {
    if (selected === null || revealed || finished) return;
    setSelections(current => [...current.slice(0, step), selected]);
    setRevealed(true);
  }

  function next() {
    if (!revealed) return;
    if (step + 1 < scenario.decisions.length) {
      setStep((index) => index + 1);
      setSelected(null);
      setRevealed(false);
    } else {
      setFinished(true);
      setReviewed((current) => current.includes(scenario.id) ? current : [...current, scenario.id]);
    }
  }

  return (
    <div className="decision-lab">
      <div className="course-intro">
        <p className="eyebrow">FirstCert · Applied decisions · {COURSE_VERSION}</p>
        <h1>Service decision lab</h1>
        <p className="lead">{COURSE_SCENARIOS.length} case studies, {SCENARIO_DECISION_COUNT} decision points. Practice recognizing risk and choosing safer responses.</p>
        <Link className="course-manual-link" href="/course-preview">← Return to the lesson player</Link>
        <Link className="course-manual-link" href="/course-preview/id-lab">Fictional ID verification practice →</Link>
        <Link className="course-manual-link" href="/course-preview/shift">Try a four-decision restaurant shift →</Link>
        <div className="course-warning" role="note"><strong>Practice only — no state credit.</strong>
          These fictional scenarios are reviewer education, not an official TABC exam. Browser review state does not prove attendance, comprehension, or certification.
        </div>
      </div>
      <div className="course-progress-panel">
        <div><strong>{reviewed.length} of {COURSE_SCENARIOS.length} cases reviewed</strong><span>Private, local device storage only</span></div>
        <progress value={reviewed.length} max={COURSE_SCENARIOS.length} aria-label="Cases reviewed" />
        <span>{Math.round(100 * reviewed.length / COURSE_SCENARIOS.length)}%</span>
      </div>
      <div className="course-grid">
        <nav className="course-sidebar" aria-label="Scenario selection">
          <h2>Choose a case</h2>
          {COURSE_SCENARIOS.map((item, index) =>
            <button type="button" key={item.id}
              aria-current={index === active ? "step" : undefined}
              className={"course-nav-item" + (index === active ? " selected" : "")}
              onClick={() => chooseScenario(index)}>
              <span className="course-nav-number">{String(index + 1).padStart(2, "0")}</span>
              <span><strong>{item.title}</strong><small>{reviewed.includes(item.id) ? "Reviewed" : "Not reviewed"} · 2 decisions{SCENARIO_BRANCHES[item.id] ? " · Branching" : ""}</small></span>
            </button>)}
        </nav>
        <section className="course-content" aria-live="polite" aria-atomic="false">
          <p className="eyebrow">Case {active + 1} of {COURSE_SCENARIOS.length} · {scenario.lessonId}</p>
          <h2>{scenario.title}</h2>
          <p className="decision-setup">{scenario.setup}</p>
          {step === 1 && consequence && <div className="course-section"><h3>What happens next</h3><p>{consequence}</p><p className="fine-print">One fictional possible outcome of your earlier choice.</p></div>}
          {!finished ? (
            <section className="decision-question">
              <p className="fine-print">Decision {step + 1} of {scenario.decisions.length}</p>
              <fieldset disabled={revealed}>
                <legend>{decision.prompt}</legend>
                {decision.choices.map((choice, index) =>
                  <label className={"course-answer" + (revealed && index === decision.correctIndex ? " recommended" : "")} key={index}>
                    <input type="radio" name={"decision-" + scenario.id + "-" + step}
                      checked={selected === index} onChange={() => setSelected(index)} />
                    <span>{choice.label}</span>
                  </label>)}
              </fieldset>
              {outcome && <div className="decision-feedback" role="status">
                <h3>{outcome.correct ? "Good decision" : "Review this choice"}</h3>
                <p>{outcome.explanation}</p>
                {!outcome.correct && <p><strong>Preferred action:</strong> {outcome.recommended}</p>}
              </div>}
              <div className="course-actions">
                {!revealed ?
                  <button type="button" className="course-primary" disabled={selected === null} onClick={evaluate}>Check decision</button> :
                  <button type="button" className="course-primary" onClick={next}>
                    {step + 1 === scenario.decisions.length ? "Finish case and review" : "Next decision"}
                  </button>}
              </div>
            </section>
          ) : (
            <section className="decision-complete" aria-labelledby="case-recap-heading">
              <p className="eyebrow">Case reviewed</p>
              <h3 id="case-recap-heading" ref={recapHeading} tabIndex={-1} className="course-focus-heading">{recap?.correct} of {scenario.decisions.length} preferred responses selected</h3>
              <h4>Review your decisions</h4>
              <ol>
                {recap?.decisions.map((item, index) => (
                  <li key={index} className="course-section">
                    <p><strong>{item.prompt}</strong></p>
                    <p><strong>Your choice:</strong> {item.selected}</p>
                    <p><strong>{item.correct ? "Preferred response" : "Needs review"}:</strong> {item.explanation}</p>
                    {!item.correct && <p><strong>Try instead:</strong> {item.recommended}</p>}
                  </li>
                ))}
              </ol>
              <p><strong>Takeaway:</strong> {scenario.takeaway}</p>
              {SCENARIO_CONVERSATIONS[scenario.id] && (
                <div className="course-section">
                  <h4>Put the decision into words</h4>
                  <p><strong>Example response:</strong> {SCENARIO_CONVERSATIONS[scenario.id].say}</p>
                  <p><strong>Team handoff:</strong> {SCENARIO_CONVERSATIONS[scenario.id].handoff}</p>
                  <p><strong>Reflect:</strong> {SCENARIO_CONVERSATIONS[scenario.id].reflection}</p>
                  <p className="fine-print">Adapt these fictional examples to the actual observations and workplace policy. They are not official legal instructions.</p>
                </div>
              )}
              <p className="fine-print">This is feedback on two fictional decisions, not a pass/fail exam or attendance record.</p>
              <div className="course-actions">
                <button type="button" className="course-secondary" onClick={() => chooseScenario(active)}>Review this case again</button>
                {active < COURSE_SCENARIOS.length - 1 &&
                  <button type="button" className="course-primary" onClick={() => chooseScenario(active + 1)}>Next case</button>}
                {active === COURSE_SCENARIOS.length - 1 && <Link className="course-primary" href="/course-preview">Back to modules</Link>}
              </div>
            </section>
          )}
          <div className="course-sources">
            <h3>Editorial source</h3>
            <ul>{scenario.sources.map((url) =>
              <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a></li>)}</ul>
          </div>
        </section>
      </div>
      <footer className="course-footer">
        <p>The decision lab does not save personal information or contact any state systems.</p>
        <button type="button" className="course-secondary"
          onClick={() => { if (window.confirm("Clear only this device's scenario-review status?")) setReviewed([]); }}>
          Reset scenario reviews
        </button>
      </footer>
    </div>
  );
}
