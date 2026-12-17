"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { COURSE_LESSONS, COURSE_VERSION, TOTAL_PLANNED_MINUTES } from "../../lib/course/curriculum";
import {
  PRACTICE_PASS_PERCENT,
  unansweredPracticePositions,
  type PresentedPracticeQuestion,
} from "../../lib/course/practice-navigation";
import type { PracticeAttempt } from "../../lib/course/practice-session";
import { LESSON_RECALL } from "../../lib/course/lesson-recall";
import TargetedRemediation from "./TargetedRemediation";
import LessonKnowledgeCheck from "./LessonKnowledgeCheck";
import LessonPracticeWorkbook from "./LessonPracticeWorkbook";
import { LESSON_CHECK_VERSION } from "../../lib/course/lesson-checks";
import type { PracticeReview } from "../../lib/course/practice-review";

// New local-only preview checkpoint version intentionally does not inherit
// prior click-through review flags as completed formative activities.
const STORAGE_KEY = "firstcert:studio:" + COURSE_VERSION + ":" + LESSON_CHECK_VERSION;
const MAX_PRACTICE_ATTEMPTS = 2;
type SavedState = { completed: string[]; selectedId?: string };

export default function CoursePlayer({ questions }: { questions: readonly PresentedPracticeQuestion[] }) {
  const [selectedId, setSelectedId] = useState(COURSE_LESSONS[0].id);
  const [completed, setCompleted] = useState<string[]>([]);
  const [passedChecks, setPassedChecks] = useState<string[]>([]);
  const [attempts, setAttempts] = useState<PracticeAttempt[]>([]);
  const [attemptsReady, setAttemptsReady] = useState(false);
  const [graderAvailable, setGraderAvailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [latestResult, setLatestResult] = useState<PracticeAttempt | null>(null);
  const [latestReview, setLatestReview] = useState<PracticeReview | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [error, setError] = useState("");
  const lessonHeadingRef = useRef<HTMLHeadingElement>(null);
  const practiceHeadingRef = useRef<HTMLHeadingElement>(null);
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousViewKeyRef = useRef<string | null>(null);
  const activeLesson = COURSE_LESSONS.find((lesson) => lesson.id === selectedId);
  const lessonIndex = COURSE_LESSONS.findIndex((lesson) => lesson.id === selectedId);
  const complete = completed.length === COURSE_LESSONS.length;
  const unansweredPositions = unansweredPracticePositions(answers, questions);
  const completedAnswers = questions.length - unansweredPositions.length;
  // Never show answer-key remediation until a server-confirmed practice receipt.
  const review = feedback && latestResult ? latestReview : null;
  // Focus only when the view really changes. Never steal focus while a
  // reviewer selects a radio choice, writes a note, or opens a detail panel.
  const viewKey = activeLesson ? "lesson:" + activeLesson.id :
    feedback && latestResult ? "practice:results" :
    examStarted ? "practice:question:" + questionIndex : "practice:overview";

  useEffect(() => {
    const previousKey = previousViewKeyRef.current;
    previousViewKeyRef.current = viewKey;
    if (previousKey === null || previousKey === viewKey) return;
    if (activeLesson) lessonHeadingRef.current?.focus();
    else if (feedback && latestResult) resultHeadingRef.current?.focus();
    else if (examStarted) questionHeadingRef.current?.focus();
    else practiceHeadingRef.current?.focus();
  }, [viewKey, activeLesson, feedback, latestResult, examStarted]);

  useEffect(() => {
    // Restore after hydration, not synchronously inside an effect body.
    const restore = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const state: unknown = JSON.parse(raw);
        if (state && typeof state === "object" && !Array.isArray(state)) {
          const candidate = state as Partial<SavedState>;
          if (Array.isArray(candidate.completed)) {
            setCompleted(COURSE_LESSONS.filter((lesson) =>
              candidate.completed?.includes(lesson.id)).map((lesson) => lesson.id));
          }
          const savedSelection = candidate.selectedId;
          if (typeof savedSelection === "string" &&
              (savedSelection === "practice" || COURSE_LESSONS.some((lesson) => lesson.id === savedSelection))) {
            setSelectedId(savedSelection);
          }
        }
      }
      } catch {
        // Private local-only progress may be unavailable in restricted browsers.
      } finally {
        setLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ completed, selectedId }));
    } catch {
      // This reviewer-only preview never treats local state as proof of attendance.
    }
  }, [loaded, completed, selectedId]);

  useEffect(() => {
    const abort = new AbortController();
    fetch("/course-preview/api/practice", { cache: "no-store", signal: abort.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Practice grader unavailable.");
        const data: unknown = await response.json();
        if (!data || typeof data !== "object" || !("attempts" in data) ||
            !Array.isArray(data.attempts)) throw new Error("Invalid grader response.");
        return data.attempts as PracticeAttempt[];
      })
      .then((value) => {
        if (!abort.signal.aborted) {
          setAttempts(value);
          setGraderAvailable(true);
        }
      })
      .catch(() => {
        if (!abort.signal.aborted) setError("Could not load private practice grading. Refresh to retry.");
      })
      .finally(() => { if (!abort.signal.aborted) setAttemptsReady(true); });
    return () => abort.abort();
  }, []);

  function markReviewed() {
    if (!activeLesson) return;
    if (!completed.includes(activeLesson.id) && !passedChecks.includes(activeLesson.id)) {
      setError("Answer all three formative questions correctly before marking this lesson reviewed.");
      return;
    }
    setError("");
    setCompleted((current) => current.includes(activeLesson.id)
      ? current : [...current, activeLesson.id]);
    if (lessonIndex < COURSE_LESSONS.length - 1) {
      setSelectedId(COURSE_LESSONS[lessonIndex + 1].id);
    } else {
      setSelectedId("practice");
    }
  }

  function startPractice() {
    if (!complete || !attemptsReady || !graderAvailable || busy || attempts.length >= MAX_PRACTICE_ATTEMPTS) return;
    setExamStarted(true);
    setLatestResult(null);
    setLatestReview(null);
    setFeedback(false);
    setAnswers({});
    setQuestionIndex(0);
    setError("");
    setSelectedId("practice");
  }

  async function submitPractice() {
    if (!complete || !examStarted || feedback || !graderAvailable || busy ||
        attempts.length >= MAX_PRACTICE_ATTEMPTS) return;
    if (completedAnswers !== questions.length) {
      setError("Answer all 40 questions before grading your practice attempt.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/course-preview/api/practice", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }), cache: "no-store",
      });
      const body: unknown = await response.json();
      if (!response.ok || !body || typeof body !== "object" ||
          !("attempt" in body) || !("attempts" in body) ||
          !Array.isArray(body.attempts) || !body.attempt) {
        throw new Error("No confirmed grade receipt.");
      }
      const receipt = body.attempt as PracticeAttempt;
      if (!Number.isInteger(receipt.correct) || receipt.total !== questions.length) {
        throw new Error("Invalid grade receipt.");
      }
      setAttempts(body.attempts as PracticeAttempt[]);
      const candidate = (body as { review?: unknown }).review;
      if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        throw new Error("Missing server review.");
      }
      const graded = candidate as PracticeReview;
      if (!graded.ready || graded.correct !== receipt.correct || graded.total !== receipt.total ||
          !Array.isArray(graded.questions) || graded.questions.length !== questions.length ||
          !Array.isArray(graded.lessons) || graded.lessons.length !== COURSE_LESSONS.length) {
        throw new Error("Review and grade receipt disagree.");
      }
      setLatestReview(graded);
      setLatestResult(receipt);
      setFeedback(true);
    } catch {
      setError("Grading was not confirmed. Refresh to check attempt history before submitting again.");
    } finally {
      setBusy(false);
    }
  }

  async function clearLocalPreview() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/course-preview/api/practice", { method: "DELETE", cache: "no-store" });
      if (!response.ok) throw new Error("Reset not confirmed.");
      setCompleted([]);
      setPassedChecks([]);
      setAttempts([]);
      setAnswers({});
      setLatestResult(null);
      setLatestReview(null);
      setFeedback(false);
      setExamStarted(false);
      setQuestionIndex(0);
      setSelectedId(COURSE_LESSONS[0].id);
      setResetConfirm(false);
      try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
    } catch {
      setError("Reset failed. Nothing was cleared; please retry.");
    } finally {
      setBusy(false);
    }
  }

  const currentQuestion = questions[questionIndex];

  return (
    <div className="course-shell">
      <a className="course-skip-link" href="#course-main">Skip to course content</a>
      <div className="course-intro">
        <p className="eyebrow">Instructor / reviewer studio · {COURSE_VERSION}</p>
        <h1>Tennessee responsible alcohol service</h1>
        <p className="lead">Eight learning modules, guided safety scenarios, and a 40-question practice knowledge check.</p>
        <div className="course-intro-links">
          <Link className="course-manual-link" href="/course-preview/manual">Open printable instructor manual →</Link>
          <Link className="course-manual-link" href="/course-preview/lab">Practice 12 interactive service scenarios →</Link>
          <Link className="course-manual-link" href="/course-preview/id-lab">Practice fictional ID verification decisions →</Link>
          <Link className="course-manual-link" href="/course-preview/audit">Open curriculum evidence audit →</Link>
          <Link className="course-manual-link" href="/course-preview/rehearsal">Rehearse and time the instructor agenda →</Link>
        </div>
        <div className="course-warning" role="note">
          <strong>Non-credit draft: not TABC-approved.</strong> This private studio does not enroll students, verify identity or instruction time,
          issue certificates, transmit records, or grant permit eligibility. The {TOTAL_PLANNED_MINUTES} minutes shown are editorial planning allocations, not earned training time.
        </div>
      </div>

      <div className="course-progress-panel">
        <div><strong>{completed.length} of {COURSE_LESSONS.length} lessons reviewed</strong><span>Locally saved on this device only</span></div>
        <progress value={completed.length} max={COURSE_LESSONS.length} aria-label="Lessons reviewed" />
        <span>{Math.round(100 * completed.length / COURSE_LESSONS.length)}%</span>
      </div>

      <div className="course-grid">
        <nav className="course-sidebar" aria-label="Draft course modules">
          <h2>Course outline</h2>
          {COURSE_LESSONS.map((lesson, index) => (
            <button key={lesson.id} type="button" className={"course-nav-item" + (selectedId === lesson.id ? " selected" : "")}
              aria-current={selectedId === lesson.id ? "step" : undefined}
              onClick={() => { setSelectedId(lesson.id); setError(""); }}>
              <span className="course-nav-number">{String(index + 1).padStart(2, "0")}</span>
              <span><strong>{lesson.title}</strong><small>{lesson.plannedMinutes} min planned · {completed.includes(lesson.id) ? "Reviewed" : "Not reviewed"}</small></span>
            </button>
          ))}
          <button type="button" className={"course-nav-item" + (selectedId === "practice" ? " selected" : "")}
            onClick={() => { setSelectedId("practice"); setError(""); }}
            aria-current={selectedId === "practice" ? "step" : undefined}>
            <span className="course-nav-number">✓</span>
            <span><strong>Practice knowledge check</strong><small>40 questions · 70% practice benchmark</small></span>
          </button>
        </nav>

        <section className="course-content" aria-label="Selected draft course content" id="course-main" tabIndex={-1}>
          {activeLesson ? (
            <article key={activeLesson.id}>
              <p className="eyebrow">Module {lessonIndex + 1} · {activeLesson.plannedMinutes} planned minutes</p>
              <h2 ref={lessonHeadingRef} tabIndex={-1} className="course-focus-heading">{activeLesson.title}</h2>
              <p className="course-objective"><strong>Learning objective:</strong> {activeLesson.objective}</p>
              {activeLesson.sections.map((section) => (
                <section className="course-section" key={section.heading}>
                  <h3>{section.heading}</h3>
                  <p>{section.body}</p>
                </section>
              ))}
              {LESSON_RECALL[activeLesson.id] && (
                <section className="course-exercise" aria-label="Shift-ready review">
                  <h3>Take it into your next shift</h3>
                  <ol>{LESSON_RECALL[activeLesson.id].steps.map(step => <li key={step}>{step}</li>)}</ol>
                  <p><strong>Avoid:</strong> {LESSON_RECALL[activeLesson.id].avoid}</p>
                  <h4>Recall without looking back</h4>
                  <p>{LESSON_RECALL[activeLesson.id].question}</p>
                  <details><summary>Compare your answer</summary><p>{LESSON_RECALL[activeLesson.id].answer}</p></details>
                  <p className="fine-print">Noncredit recall aid. Follow applicable requirements and workplace policy.</p>
                </section>
              )}
              <LessonPracticeWorkbook key={activeLesson.id} lessonId={activeLesson.id} />
              <section className="course-exercise">
                <h3>Applied scenario</h3>
                <p>{activeLesson.exercise.prompt}</p>
                <details><summary>Show instructor discussion guide</summary><p>{activeLesson.exercise.modelResponse}</p></details>
              </section>
              <LessonKnowledgeCheck
                key={activeLesson.id}
                lessonId={activeLesson.id}
                passed={completed.includes(activeLesson.id) || passedChecks.includes(activeLesson.id)}
                onPass={() => setPassedChecks((current) =>
                  current.includes(activeLesson.id) ? current : [...current, activeLesson.id])}
              />
              <section className="course-sources">
                <h3>Sources for reviewer verification</h3>
                <ul>{activeLesson.sources.map((url) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{new URL(url).hostname}</a></li>)}</ul>
              </section>
              <div className="course-actions">
                <button type="button" className="course-primary" onClick={markReviewed}
                  disabled={!completed.includes(activeLesson.id) && !passedChecks.includes(activeLesson.id)}>
                  {completed.includes(activeLesson.id) ? "Continue to next module" : "Mark draft lesson reviewed"}
                </button>
                <button type="button" className="course-secondary" onClick={() => window.print()}>Print draft lesson</button>
                {error && <p role="alert" className="form-message">{error}</p>}
              </div>
            </article>
          ) : (
            <section className="course-practice">
              <p className="eyebrow">Internal assessment preview</p>
              <h2 ref={practiceHeadingRef} tabIndex={-1} className="course-focus-heading">40-question practice knowledge check</h2>
              <p>The browser receives prompts and choices only; suggested answers and explanations appear after the server grades a demo submission. This remains neither a proctored nor an officially recognized exam. A 70% result is a <strong>practice benchmark only</strong>; passing does not earn a certificate.</p>

              {!complete && <p className="form-pending">Review all eight draft lessons before opening the practice check.</p>}
              {!attemptsReady && <p role="status">Loading private practice grading…</p>}
              {error && <p role="alert" className="form-message">{error}</p>}
              {attempts.length > 0 && <div className="course-attempts">
                <h3>Practice attempt history (session-bound demo only)</h3>
                <ol>{attempts.map((attempt, i) =>
                  <li key={attempt.submittedAt + i}>Attempt {i + 1}: {attempt.correct}/{attempt.total} correct ({attempt.percent}%) — {attempt.passed ? "Practice benchmark met" : "Needs review"}</li>)}
                </ol>
              </div>}

              {complete && attemptsReady && graderAvailable && !examStarted && attempts.length < MAX_PRACTICE_ATTEMPTS &&
                <button type="button" className="course-primary" onClick={startPractice}>Start practice attempt {attempts.length + 1} of {MAX_PRACTICE_ATTEMPTS}</button>}

              {attempts.length >= MAX_PRACTICE_ATTEMPTS && !examStarted &&
                <p className="form-pending">Two sample attempts have been used in this reviewer session. These attempts are not a real re-examination record and can be reset in this demo.</p>}

              {examStarted && !feedback && (
                <div className="course-question">
                  <div className="course-question-top">
                    <h3 ref={questionHeadingRef} tabIndex={-1} className="course-focus-heading">
                      Question {questionIndex + 1} of {questions.length}
                    </h3>
                    <span role="status" aria-live="polite" aria-atomic="true">{completedAnswers} answered</span>
                  </div>
                  <progress value={completedAnswers} max={questions.length} aria-label="Practice questions answered" />
                  <details className="course-question-jump">
                    <summary>Jump to any question · {unansweredPositions.length} unanswered</summary>
                    <nav className="course-question-jump-grid" aria-label="Practice question navigation">
                      {questions.map((question, index) => {
                        const answered = !unansweredPositions.includes(index);
                        return <button type="button" key={question.id}
                          className={"course-question-jump-item" + (answered ? " answered" : "")}
                          aria-label={"Question " + (index + 1) + (answered ? ", answered" : ", unanswered")}
                          aria-current={index === questionIndex ? "step" : undefined}
                          onClick={() => setQuestionIndex(index)}>{index + 1}</button>;
                      })}
                    </nav>
                    <p className="fine-print">Outlined items are unanswered. This is a navigation aid for the noncredit practice check.</p>
                  </details>
                  <fieldset aria-describedby="practice-keyboard-help">
                    <legend>{currentQuestion.prompt}</legend>
                    <p id="practice-keyboard-help" className="fine-print">
                      Use Tab to enter the answer group, arrow keys to change the selected answer,
                      then Tab to reach Previous or Next question.
                    </p>
                    {currentQuestion.options.map((option, index) => (
                      <label className="course-answer" key={option}>
                        <input type="radio" name={currentQuestion.id} checked={answers[currentQuestion.id] === index}
                          onChange={() => setAnswers((current) => ({ ...current, [currentQuestion.id]: index }))} />
                        <span>{option}</span>
                      </label>
                    ))}
                  </fieldset>
                  <div className="course-actions">
                    <button type="button" className="course-secondary" disabled={questionIndex === 0}
                      onClick={() => setQuestionIndex((i) => Math.max(0, i - 1))}>Previous</button>
                    {questionIndex < questions.length - 1 ?
                      <button type="button" className="course-primary" onClick={() => setQuestionIndex((i) => Math.min(questions.length - 1, i + 1))}>Next question</button> :
                      <button type="button" className="course-primary" disabled={completedAnswers !== questions.length || busy}
                        onClick={submitPractice}>Grade practice check</button>}
                  </div>
                  {questionIndex === questions.length - 1 && completedAnswers < questions.length && (
                    <div className="course-unanswered-help" role="note">
                      <p>{unansweredPositions.length} unanswered question(s) remain. Complete
                        them before this private practice check can be graded.</p>
                      <button type="button" className="course-secondary"
                        onClick={() => setQuestionIndex(unansweredPositions[0])}>
                        Go to first unanswered question {unansweredPositions[0] + 1}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {feedback && latestResult && (
                <div className="course-results" role="region" aria-labelledby="practice-result-heading">
                  <h3 id="practice-result-heading" ref={resultHeadingRef} tabIndex={-1} className="course-focus-heading">
                    Practice score: {latestResult.percent}% ({latestResult.correct}/{latestResult.total})
                  </h3>
                  <p>{latestResult.passed ? "You met the practice knowledge benchmark." : "Review the lessons and explanations below before another practice attempt."} No official completion credit is awarded.</p>
                  {review?.ready && review.correct === latestResult.correct && review.total === latestResult.total ? (
                    <>
                      <section className="course-remediation" aria-labelledby="practice-remediation-title">
                        <h4 id="practice-remediation-title">Your topic-by-topic learning review</h4>
                        <p>{review.missed === 0 ?
                          "All practice questions matched the suggested answers." :
                          review.missed + " question(s) need review across the modules below."}
                          {" "}These are noncredit study suggestions; only the server-confirmed receipt records a demo score.</p>
                        <div className="course-remediation-grid">
                          {review.lessons.map(lesson => (
                            <article key={lesson.lessonId} className={lesson.needsReview ? "remediation-needed" : ""}>
                              <h5>{lesson.title}</h5>
                              <p>{lesson.correct}/{lesson.total} correct
                                {lesson.needsReview ? " · Review this topic" : " · No mistakes"}</p>
                              {lesson.needsReview && <p className="fine-print">
                                Revisit question{lesson.missedQuestionIds.length === 1 ? "" : "s"} {lesson.missedQuestionIds.join(", ")}.
                              </p>}
                              <button type="button" className="course-secondary"
                                onClick={() => { setSelectedId(lesson.lessonId); setError(""); }}>
                                Review this lesson
                              </button>
                            </article>
                          ))}
                        </div>
                      </section>
                      <TargetedRemediation review={review} />
                      <div className="course-review">
                        <h4>Review each answer and its explanation</h4>
                        {review.questions.map((item, i) => (
                          <details key={item.id} open={!item.correct}>
                            <summary>Question {i + 1}: {item.correct ? "Correct" : "Review needed"} — {item.prompt}</summary>
                            <p><strong>Your selected answer:</strong> {item.selectedAnswer}</p>
                            {!item.correct && <p><strong>Preferred answer:</strong> {item.correctAnswer}</p>}
                            {!item.correct && item.wrongChoiceFeedback && (
                              <p><strong>Why that choice is misleading:</strong> {item.wrongChoiceFeedback}</p>
                            )}
                            <p><strong>Underlying principle:</strong> {item.explanation}</p>
                          </details>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p role="alert" className="form-message">The confirmed practice score and local answers
                      could not be reconciled. Refresh the page to check the recorded practice attempt
                      before proceeding; no official credit exists in this preview.</p>
                  )}
                  <div className="course-actions">
                    <button type="button" className="course-secondary" onClick={() => { setExamStarted(false); setFeedback(false); }}>
                      View attempt history
                    </button>
                    {attempts.length < MAX_PRACTICE_ATTEMPTS &&
                      <button type="button" className="course-primary" onClick={startPractice}>Try practice again</button>}
                  </div>
                </div>
              )}
            </section>
          )}
        </section>
      </div>
      <footer className="course-footer">
        <p>No course certificates, tuition, student accounts or TABC reporting are available in the studio. Lesson reviews stay in your browser; practice demo attempts use signed session-bound cookies. Neither is proof of attendance.</p>
        {!resetConfirm ?
          <button type="button" className="course-secondary" onClick={() => setResetConfirm(true)}>Reset local demo progress</button> :
          <div className="course-actions"><span>Reset local lesson reviews and practice demonstration attempts for this reviewer session?</span>
            <button type="button" className="course-secondary" disabled={busy} onClick={clearLocalPreview}>Yes, reset</button>
            <button type="button" className="course-secondary" onClick={() => setResetConfirm(false)}>Cancel</button>
          </div>}
        <p className="fine-print">Reviewer content v{COURSE_VERSION} · Planned allocation {TOTAL_PLANNED_MINUTES} minutes · Minimum practice score {PRACTICE_PASS_PERCENT}% · Regulatory review unresolved</p>
      </footer>
    </div>
  );
}
