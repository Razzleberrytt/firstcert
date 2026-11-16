"use client";

import { useState, type FormEvent } from "react";

export default function PreviewGate() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await fetch("/api/course-preview/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
        cache: "no-store",
      });
      if (!result.ok) {
        setError(result.status === 429
          ? "Too many failed preview login attempts. Please retry after the temporary lockout."
          : "Could not unlock. Check the preview password.");
        return;
      }
      window.location.reload();
    } catch {
      setError("The preview could not be reached.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="course-login">
      <h2>Private course studio</h2>
      <p>Reviewer-only draft. This is not TABC-approved training and cannot issue completion credit.</p>
      <form onSubmit={unlock}>
        <label htmlFor="preview-password">Preview password</label>
        <input id="preview-password" type="password" autoComplete="current-password"
          required minLength={12} value={password} onChange={(event) => setPassword(event.target.value)} />
        <button disabled={busy} type="submit">{busy ? "Checking…" : "Open course preview"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
