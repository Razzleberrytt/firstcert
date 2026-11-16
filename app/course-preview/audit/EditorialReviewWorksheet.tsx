"use client";

import { useEffect, useState } from "react";
import type { courseEditorialAudit } from "../../../lib/course/editorial-audit";

type Audit = ReturnType<typeof courseEditorialAudit>;
type EditorialStatus = "unreviewed" | "needs_revision" | "editorially_reviewed";
type ReviewEntry = { status: EditorialStatus; note: string };
type ReviewState = Record<string, ReviewEntry>;

const ALLOWED_STATUSES: readonly EditorialStatus[] =
  ["unreviewed", "needs_revision", "editorially_reviewed"];

function validEntry(value: unknown): value is ReviewEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const entry = value as Record<string, unknown>;
  return ALLOWED_STATUSES.includes(entry.status as EditorialStatus) &&
    typeof entry.note === "string" && entry.note.length <= 800;
}

function downloadExport(value: unknown, name: string) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function EditorialReviewWorksheet({ audit }: { audit: Audit }) {
  const storageKey = "firstcert:editorial-review:" + audit.version;
  const [entries, setEntries] = useState<ReviewState>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      try {
        const json: unknown = JSON.parse(window.localStorage.getItem(storageKey) || "null");
        if (json && typeof json === "object" && !Array.isArray(json)) {
          const candidate = json as Record<string, unknown>;
          const restored: ReviewState = {};
          for (const topic of audit.crosswalk) {
            const value = candidate[topic.id];
            if (validEntry(value)) restored[topic.id] = value;
          }
          setEntries(restored);
        }
      } catch {
        // Private browsing can prevent local storage. Review still works in memory.
      } finally { setLoaded(true); }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [storageKey, audit.crosswalk]);

  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(storageKey, JSON.stringify(entries)); }
    catch { /* Browser-local reviewer notes are optional. */ }
  }, [loaded, entries, storageKey]);

  function update(id: string, changes: Partial<ReviewEntry>) {
    setEntries(current => {
      const old = current[id] || { status: "unreviewed", note: "" };
      return { ...current, [id]: { ...old, ...changes } };
    });
  }

  const done = audit.crosswalk.filter(row =>
    (entries[row.id]?.status || "unreviewed") === "editorially_reviewed").length;
  const revisions = audit.crosswalk.filter(row =>
    entries[row.id]?.status === "needs_revision").length;

  function saveReview() {
    downloadExport({
      exportType: "firstcert_editorial_review_unapproved",
      exportedAt: new Date().toISOString(),
      regulatoryApproval: false,
      privateEditorialOnly: true,
      notice: "Reviewer notes only: no state-recognized approval, learner progress or attendance",
      draft: audit,
      entries: Object.fromEntries(audit.crosswalk.map(row => [
        row.id, entries[row.id] || { status: "unreviewed", note: "" }
      ])),
    }, "firstcert-editorial-review-" + audit.version + ".json");
  }

  function resetReview() {
    if (!window.confirm("Clear this browser's private editorial notes for this draft?")) return;
    setEntries({});
  }

  return (
    <section className="audit-review-worksheet" aria-labelledby="audit-worksheet-title">
      <h2 id="audit-worksheet-title">Reviewer worksheet</h2>
      <p>Log editorial feedback against each proposed topic. Notes remain in this browser unless
        you explicitly export them. <strong>Do not include real student names, health information
        or other personal details.</strong> Marking a topic editorially reviewed is not TABC approval.</p>
      <div className="course-progress-panel">
        <div><strong>{done} of {audit.crosswalk.length} editorial topics reviewed</strong>
          <span>{revisions} flagged for revisions · All regulatory approval gates still unresolved</span></div>
        <progress max={audit.crosswalk.length} value={done} aria-label="Editorially reviewed topics" />
      </div>
      <div className="audit-review-items">{audit.crosswalk.map(row => {
        const current = entries[row.id] || { status: "unreviewed", note: "" };
        return (
          <details key={row.id} className="audit-review-item">
            <summary>{row.topic} <span>— {current.status === "editorially_reviewed" ? "Editorial review noted" :
              current.status === "needs_revision" ? "Needs revision" : "Not reviewed"}</span></summary>
            <p className="fine-print">Section links: {row.anchors.map(a =>
              a.lessonId + " / " + a.heading).join(" · ")}</p>
            <label htmlFor={"editorial-status-" + row.id}>Internal reviewer status</label>
            <select id={"editorial-status-" + row.id} value={current.status}
              onChange={event => update(row.id, { status: event.target.value as EditorialStatus })}>
              <option value="unreviewed">Not reviewed</option>
              <option value="needs_revision">Needs revision</option>
              <option value="editorially_reviewed">Reviewed editorially — NOT authority-approved</option>
            </select>
            <label htmlFor={"editorial-note-" + row.id}>Reviewer feedback (max 800 characters)</label>
            <textarea id={"editorial-note-" + row.id} rows={3} maxLength={800}
              value={current.note}
              onChange={event => update(row.id, { note: event.target.value.slice(0, 800) })}
              placeholder="What source, correction or missing exercise needs attention?" />
          </details>
        );
      })}</div>
      <div className="course-actions">
        <button type="button" className="course-primary" onClick={saveReview}>
          Export draft audit and reviewer notes (.json)
        </button>
        <button type="button" className="course-secondary" onClick={resetReview}>
          Clear local editorial notes
        </button>
      </div>
      <p className="fine-print">Exported JSON is a portable editorial worksheet, not a regulator submission,
        security audit, valid training record or approval certificate. Browser storage is not a backup;
        export anything you want to retain.</p>
    </section>
  );
}
