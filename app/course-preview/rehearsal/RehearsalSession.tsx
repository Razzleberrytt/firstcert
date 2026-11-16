"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  REHEARSAL_STORAGE_KEY, REHEARSAL_SCHEMA_VERSION,
  rehearsalSegments, rehearsalSummary, normalizeRehearsalRecords,
  type RehearsalRecord,
} from "../../../lib/course/rehearsal";

const SEGMENTS = rehearsalSegments();
const MAX_SECONDS_PER_SEGMENT = 8 * 3600;

function stopwatchLabel(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  return String(Math.floor(seconds / 3600)).padStart(2, "0") + ":" +
    String(Math.floor(seconds % 3600 / 60)).padStart(2, "0") + ":" +
    String(seconds % 60).padStart(2, "0");
}

function exportJson(value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "firstcert-facilitator-rehearsal.json";
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function RehearsalSession() {
  const [records, setRecords] = useState<RehearsalRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [heldSeconds, setHeldSeconds] = useState(0);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [clockNow, setClockNow] = useState(0);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");
  const selected = SEGMENTS[selectedIndex];
  const summary = useMemo(() => rehearsalSummary(records), [records]);
  const activeSeconds = Math.max(0, heldSeconds +
    (startedAt === null ? 0 : Math.max(0, clockNow - startedAt) / 1000));
  const selectedSaved = records.find(record => record.segmentKey === selected.segmentKey);
  const running = startedAt !== null;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const parsed: unknown = JSON.parse(window.localStorage.getItem(REHEARSAL_STORAGE_KEY) || "[]");
        const restored = normalizeRehearsalRecords(parsed);
        setRecords(restored);
        const firstIncomplete = SEGMENTS.findIndex(item => !restored.some(r => r.segmentKey === item.segmentKey));
        if (firstIncomplete >= 0) setSelectedIndex(firstIncomplete);
      } catch {
        setRecords([]);
      } finally {
        setLoaded(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(REHEARSAL_STORAGE_KEY, JSON.stringify(records)); }
    catch { /* Storage is optional, explicit JSON export is available. */ }
  }, [records, loaded]);

  useEffect(() => {
    if (startedAt === null) return;
    const interval = window.setInterval(() => setClockNow(Date.now()), 500);
    return () => window.clearInterval(interval);
  }, [startedAt]);

  function selectSegment(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= SEGMENTS.length) return;
    if (running && !window.confirm("Stop the active stopwatch and discard unrecorded time?")) return;
    setSelectedIndex(index);
    setStartedAt(null);
    setHeldSeconds(0);
    setClockNow(0);
    setNote(records.find(record => record.segmentKey === SEGMENTS[index].segmentKey)?.note || "");
    setMessage("");
  }

  function start() {
    if (running || activeSeconds >= MAX_SECONDS_PER_SEGMENT) return;
    const now = Date.now();
    setStartedAt(now);
    setClockNow(now);
    setMessage("");
  }

  function pause() {
    if (startedAt === null) return;
    const now = Date.now();
    setHeldSeconds(seconds => Math.min(MAX_SECONDS_PER_SEGMENT, seconds + Math.max(0, now - startedAt) / 1000));
    setStartedAt(null);
    setClockNow(now);
  }

  function resetStopwatch() {
    if (running && !window.confirm("Discard the current stopwatch time?")) return;
    setStartedAt(null);
    setHeldSeconds(0);
    setClockNow(0);
    setMessage("Unrecorded stopwatch time cleared. Saved segment results are unchanged.");
  }

  function recordSegment() {
    const now = Date.now();
    const seconds = Math.round(Math.max(0, heldSeconds +
      (startedAt === null ? 0 : Math.max(0, now - startedAt) / 1000)));
    if (seconds < 1 || seconds > MAX_SECONDS_PER_SEGMENT) {
      setMessage("Run the stopwatch before recording a segment (maximum eight hours).");
      return;
    }
    const saved: RehearsalRecord = {
      segmentKey: selected.segmentKey,
      elapsedSeconds: seconds,
      recordedAt: new Date(now).toISOString(),
      note: note.slice(0, 1000),
    };
    const next = normalizeRehearsalRecords([
      ...records.filter(item => item.segmentKey !== selected.segmentKey), saved,
    ]);
    setRecords(next);
    setHeldSeconds(0);
    setStartedAt(null);
    setClockNow(0);
    setMessage("Recorded this rehearsal segment locally. It is not verified class attendance.");
  }

  function clearAll() {
    if (!window.confirm("Clear all saved facilitator rehearsal measurements and notes from this browser?")) return;
    setRecords([]);
    setSelectedIndex(0);
    setHeldSeconds(0);
    setStartedAt(null);
    setClockNow(0);
    setNote("");
    setMessage("Local rehearsal measurements cleared.");
  }

  const recorded = Math.round(summary.recordedMinutes * 10) / 10;
  return (
    <div className="rehearsal-page">
      <section className="course-intro">
        <p className="eyebrow">FirstCert · Private course pilot rehearsal</p>
        <h1>Facilitator rehearsal timer</h1>
        <p className="lead">Time and rehearse the {summary.totalSegments} draft agenda segments.
          Compare planned durations with how long a real practice run takes.</p>
        <div className="course-intro-links">
          <Link className="course-manual-link" href="/course-preview">← Private course</Link>
          <Link className="course-manual-link" href="/course-preview/manual">Instructor manual</Link>
          <Link className="course-manual-link" href="/course-preview/audit">Curriculum audit</Link>
        </div>
        <div className="course-warning" role="note">
          <strong>This is a rehearsal stopwatch, not a state-recognized attendance system.</strong>
          Browser timers and facilitator-entered notes do not verify student identity, instruction,
          attention, instructor supervision, or TABC-compliant course duration. Do not run approved classes
          or collect real trainee details here. Pause the timer whenever rehearsal teaching stops.
        </div>
      </section>

      <section aria-labelledby="rehearsal-progress">
        <h2 id="rehearsal-progress">Draft pacing overview</h2>
        <div className="rehearsal-overview">
          <div><strong>{summary.recordedSegments}/{summary.totalSegments}</strong><span>Agenda segments rehearsed</span></div>
          <div><strong>{summary.totalPlannedMinutes} min</strong><span>Planned editorial agenda</span></div>
          <div><strong>{recorded} min</strong><span>Locally recorded stopwatch time</span></div>
          <div><strong>{summary.varianceForRecordedMinutes > 0 ? "+" : ""}{summary.varianceForRecordedMinutes} min</strong>
            <span>Difference on recorded segments only</span></div>
        </div>
        <progress aria-label="Agenda segments rehearsed" max={summary.totalSegments} value={summary.recordedSegments} />
        <p className="fine-print">Comparisons exclude unrecorded segments. No actual instructional minutes are
          verified by this prototype; browser timers can run without anyone learning.</p>
      </section>

      <section className="rehearsal-editor" aria-labelledby="rehearsal-active-title">
        <h2 id="rehearsal-active-title">Rehearse a segment</h2>
        <label htmlFor="rehearsal-segment">Choose lesson and segment</label>
        <select id="rehearsal-segment" value={selectedIndex}
          onChange={event => selectSegment(Number(event.target.value))}>
          {SEGMENTS.map((segment, index) =>
            <option key={segment.segmentKey} value={index}>
              {index + 1}. {segment.lessonTitle}: {segment.title}
              {records.some(record => record.segmentKey === segment.segmentKey) ? " (recorded)" : ""}
            </option>)}
        </select>
        <div className="rehearsal-plan">
          <p className="eyebrow">{selected.mode} · Segment {selectedIndex + 1} of {SEGMENTS.length}</p>
          <h3>{selected.title}</h3>
          <p><strong>Planned length:</strong> {selected.minutes} minutes</p>
          <p><strong>Facilitator:</strong> {selected.instructorActions}</p>
          <p><strong>Reviewer/learner activity:</strong> {selected.learnerActions}</p>
        </div>
        {selectedSaved && <p className="rehearsal-saved" role="status">
          Previous rehearsal: {stopwatchLabel(selectedSaved.elapsedSeconds)} measured on this device.
          Start and record a new run to replace it.
        </p>}
        <div className="rehearsal-clock" aria-label="Stopwatch elapsed time" aria-live="off">
          <strong>{stopwatchLabel(activeSeconds)}</strong>
          <span>{running ? "Stopwatch running" : "Stopwatch paused or not started"} · Target {selected.minutes} min</span>
        </div>
        <div className="course-actions">
          {!running ?
            <button type="button" className="course-primary" disabled={activeSeconds >= MAX_SECONDS_PER_SEGMENT}
              onClick={start}>{activeSeconds > 0 ? "Resume stopwatch" : "Start stopwatch"}</button> :
            <button type="button" className="course-primary" onClick={pause}>Pause stopwatch</button>}
          <button type="button" className="course-secondary" onClick={resetStopwatch}>Reset stopwatch</button>
        </div>
        <label htmlFor="rehearsal-note">Facilitator reflection (optional, max 1,000 characters)</label>
        <textarea id="rehearsal-note" rows={4} maxLength={1000} value={note}
          onChange={event => setNote(event.target.value.slice(0, 1000))}
          placeholder="What took more time? Which explanation or exercise needs revision? No personal details." />
        <div className="course-actions">
          <button type="button" className="course-primary" onClick={recordSegment}
            disabled={activeSeconds < 1 || activeSeconds > MAX_SECONDS_PER_SEGMENT}>
            Record rehearsal duration
          </button>
          <button type="button" className="course-secondary"
            disabled={selectedIndex === SEGMENTS.length - 1}
            onClick={() => selectSegment(selectedIndex + 1)}>
            Next segment
          </button>
        </div>
        {message && <p role="status">{message}</p>}
      </section>

      <section aria-labelledby="rehearsal-results">
        <h2 id="rehearsal-results">Recorded segment timings</h2>
        <div className="audit-table-scroll">
          <table className="audit-table">
            <thead><tr>
              <th scope="col">Segment</th><th scope="col">Planned</th>
              <th scope="col">Measured</th><th scope="col">Variance</th>
            </tr></thead>
            <tbody>{summary.segments.map(segment => <tr key={segment.segmentKey}>
              <th scope="row">{segment.lessonTitle}: {segment.title}</th>
              <td>{segment.minutes} min</td>
              <td>{Math.round(segment.elapsedSeconds / 6) / 10} min</td>
              <td>{segment.deltaSeconds < 0 ? "" : "+"}{Math.round(segment.deltaSeconds / 6) / 10} min</td>
            </tr>)}</tbody>
          </table>
        </div>
        {summary.recordedSegments === 0 && <p>No segments have been recorded yet.</p>}
        <div className="course-actions">
          <button type="button" className="course-primary" disabled={records.length === 0}
            onClick={() => exportJson({
              exportType: "firstcert_unverified_facilitator_rehearsal",
              exportedAt: new Date().toISOString(),
              draftVersion: summary.courseVersion,
              schemaVersion: REHEARSAL_SCHEMA_VERSION,
              regulatoryApproval: false,
              attendanceVerified: false,
              summary,
              records: normalizeRehearsalRecords(records),
            })}>Export unverified rehearsal results (.json)</button>
          <button type="button" className="course-secondary" onClick={clearAll}>Clear all local rehearsals</button>
        </div>
        <p className="fine-print">Records are kept only in this browser and can be edited/reset.
          Export is a pilot observation, not defensible regulator-facing attendance evidence.
          Unrecorded in-progress stopwatch time is lost when refreshing or closing this page.</p>
      </section>

      <footer className="course-footer">
        <p>FirstCert · Private editorial rehearsal · Noncredit and not TABC-approved.
          No permit, class completion, state reporting, official examination or student records.</p>
      </footer>
    </div>
  );
}
