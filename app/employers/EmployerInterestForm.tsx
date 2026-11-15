"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

const PREMIUM_OPTIONS = [
  { label: "Published reporting schedule", description: "Clear expected submission timing" },
  { label: "Provider transmission evidence", description: "Documented send status, separate from state acceptance" },
  { label: "Employer training visibility", description: "Easier visibility into new-hire progress" },
  { label: "Other", description: "A different reason" },
] as const;

const INTENT_OPTIONS = [
  "Would consider after approval",
  "Would discuss pilot after approval",
  "Unlikely at this price",
  "Not sure",
] as const;

export default function EmployerInterestForm() {
  const openedAt = useRef(0);
  const submissionId = useRef("");
  useEffect(() => {
    openedAt.current = Date.now();
    submissionId.current = crypto.randomUUID();
  }, []);
  const [businessName, setBusinessName] = useState("");
  const [contactName, setContactName] = useState("");
  const [workEmail, setWorkEmail] = useState("");
  const [seatCount, setSeatCount] = useState("5");
  const [reasons, setReasons] = useState<string[]>([]);
  const [otherReason, setOtherReason] = useState("");
  const [delayExperience, setDelayExperience] = useState("Unsure");
  const [intent, setIntent] = useState("Not sure");
  const [followUp, setFollowUp] = useState(false);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [message, setMessage] = useState("");

  function toggleReason(value: string, checked: boolean) {
    setReasons((current) => checked
      ? [...current, value]
      : current.filter((existing) => existing !== value));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || succeeded) return;
    setBusy(true);
    setMessage("");
    // Retain the same ID on retry when the server may have saved an uncertain response.
    if (!submissionId.current) submissionId.current = crypto.randomUUID();
    try {
      const result = await fetch("/api/employer-interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessName, contactName, workEmail,
          seatCount: Number(seatCount),
          reasons, otherReason, delayExperience, intent,
          consent, followUp, website, startedAt: openedAt.current,
          submissionId: submissionId.current,
        }),
      });
      const body: unknown = await result.json();
      const responseMessage = body && typeof body === "object" && "message" in body &&
        typeof body.message === "string" ? body.message : "Unable to confirm submission.";
      if (result.status === 201) {
        setSucceeded(true);
        setMessage(responseMessage);
      } else {
        setMessage(responseMessage);
      }
    } catch {
      setMessage("Submission failed. Your response has not been confirmed saved. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (succeeded) {
    return (
      <div className="research-success" role="status" aria-live="polite">
        <h3>Research response saved</h3>
        <p>{message} This is not a training reservation, enrollment, or purchase.</p>
      </div>
    );
  }

  return (
    <form className="employer-form" onSubmit={submit} aria-label="Employer research interest form">
      <p>
        We are testing <strong>conditional interest</strong> at a proposed $34.99/seat
        before regulatory approval. This does not reserve seats or commit you to a purchase.
      </p>
      <div className="loi-form">
        <label>
          Restaurant or business name (required)
          <input required value={businessName} onChange={(event) => setBusinessName(event.target.value)}
            maxLength={180} autoComplete="organization" />
        </label>
        <label>
          Estimated seats in the first 12 months (required)
          <input required type="number" min={1} max={10000} step={1} value={seatCount}
            onChange={(event) => setSeatCount(event.target.value)} />
        </label>
        <label>
          Your name (optional)
          <input value={contactName} maxLength={160} autoComplete="name"
            onChange={(event) => setContactName(event.target.value)} />
        </label>
        <label>
          Work email (required only for follow-up)
          <input type="email" value={workEmail} maxLength={180} autoComplete="email"
            required={followUp} onChange={(event) => setWorkEmail(event.target.value)} />
        </label>
      </div>
      <fieldset className="loi-reasons">
        <legend>Which benefits might justify paying $10 more per employee?</legend>
        {PREMIUM_OPTIONS.map((option) => (
          <label key={option.label} className="loi-check">
            <input type="checkbox" checked={reasons.includes(option.label)}
              onChange={(event) => toggleReason(option.label, event.target.checked)} />
            <span>{option.label} — {option.description}</span>
          </label>
        ))}
        <p className="fine-print">Leave all unchecked if none would justify the premium.</p>
        <label>
          Other reason (optional)
          <input value={otherReason} maxLength={240} onChange={(event) => setOtherReason(event.target.value)} />
        </label>
      </fieldset>
      <div className="loi-form">
        <label>
          Have reporting delays affected staffing?
          <select value={delayExperience} onChange={(event) => setDelayExperience(event.target.value)}>
            <option>Yes</option>
            <option>No</option>
            <option>Unsure</option>
          </select>
        </label>
        <label>
          At $34.99/seat, after official approval, would you…
          <select value={intent} onChange={(event) => setIntent(event.target.value)}>
            {INTENT_OPTIONS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
      </div>
      <div className="spam-trap" aria-hidden="true">
        <label>Website (leave blank)
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
      </div>
      <label className="loi-check consent-check">
        <input type="checkbox" checked={consent} required
          onChange={(event) => setConsent(event.target.checked)} />
        <span>
          I agree to have this research response stored and reviewed under the{" "}
          <a href="/privacy/">FirstCert research privacy notice</a>.
        </span>
      </label>
      <label className="loi-check consent-check">
        <input type="checkbox" checked={followUp}
          onChange={(event) => setFollowUp(event.target.checked)} />
        <span>FirstCert may email me about employer research or a possible future pilot.</span>
      </label>
      <button type="submit" className="primary-link print-button" disabled={busy || !consent}>
        {busy ? "Saving response…" : "Submit non-binding research feedback"}
      </button>
      <p role="status" aria-live="polite" className={message ? "form-message" : "fine-print"}>
        {message || "No payment, enrollment, official certification, or seat reservation is available."}
      </p>
    </form>
  );
}
