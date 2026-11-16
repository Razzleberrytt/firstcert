"use client";

import { useState } from "react";

/**
 * Locks this browser's current reviewer preview. Local editorial notes and
 * rehearsal data stay on this device unless separately cleared by the user.
 */
export default function PreviewSignOut() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await fetch("/course-preview/api/session", {
        method: "DELETE",
        cache: "no-store",
      });
      if (!result.ok) throw new Error("Sign-out not confirmed.");
      window.location.assign("/course-preview");
    } catch {
      setError("Could not lock this reviewer session. Please retry or clear this site's cookies.");
      setBusy(false);
    }
  }

  return (
    <div className="preview-signout">
      <button type="button" className="course-secondary" onClick={signOut} disabled={busy}>
        {busy ? "Locking…" : "Lock private preview"}
      </button>
      {error && <p role="alert">{error}</p>}
      <p className="fine-print">
        Locking clears this browser&apos;s preview and practice cookies.
        Browser-local editorial notes and draft lesson reviews remain on this device.
      </p>
    </div>
  );
}
