"use client";

import Link from "next/link";
import { useState } from "react";

const PREMIUM_REASONS = [
  { id: "schedule", label: "Published reporting schedule and target cutoff" },
  { id: "proof", label: "Provider transmission evidence and visible status" },
  { id: "employer", label: "Employer visibility into new-hire readiness" },
] as const;

export default function EmployerLoiPage() {
  const [business, setBusiness] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [seats, setSeats] = useState("");
  const [reasons, setReasons] = useState<string[]>([]);
  const [other, setOther] = useState("");
  const [signature, setSignature] = useState("");
  const [date, setDate] = useState("");

  const toggleReason = (value: string, checked: boolean) =>
    setReasons((current) => checked ? [...current, value] : current.filter((item) => item !== value));

  return (
    <main className="page">
      <div className="container loi-container">
        <nav className="loi-nav">
          <Link href="/employers/">← Employer preview</Link>
        </nav>
        <p className="eyebrow">FirstCert · Employer research only</p>
        <h1 className="loi-title">Founding Employer Letter of Intent</h1>
        <p className="lead loi-intro">
          Use this printable worksheet to express interest in a future, TABC-approved
          FirstCert training program. It is not a reservation, purchase order,
          enrollment, or binding contract.
        </p>
        <p className="note">
          FirstCert is not yet TABC-approved, and no course or permit is available
          through FirstCert. No payment or deposit is requested. Information entered
          here stays in your browser: this page does not transmit or save it.
          Printing this worksheet does not send it to FirstCert.
        </p>

        <div className="loi-sheet">
          <h2>Proposed commercial terms</h2>
          <p>
            If FirstCert obtains the required approvals and launches, the
            employer below may consider approximately the number of training
            seats indicated at a <strong>proposed $34.99 each</strong>.
            This amount is intended to include the $15 state training registration
            fee, but excludes the separate $20 state permit application fee.
            Actual terms and availability remain subject to regulatory approval.
          </p>
          <p>
            The proposed value: transparent completion, provider reporting,
            and state permit milestones, plus a target 3 PM Central business-day
            cutoff for same-business-day transmission <strong>if</strong> TABC permits
            the workflow and FirstCert verifies it operationally. State receipt and
            permit issuance cannot be guaranteed.
          </p>
          <div className="loi-form">
            <label>Employer or business name
              <input value={business} onChange={(e) => setBusiness(e.target.value)} placeholder="Business name" maxLength={180} />
            </label>
            <label>Contact name and role
              <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Name and title" maxLength={160} />
            </label>
            <label>Work email (optional)
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@business.com" maxLength={180} />
            </label>
            <label>Approximate seats in the first 12 months after launch
              <input type="number" min="0" max="10000" step="1" value={seats} onChange={(e) => setSeats(e.target.value)} placeholder="e.g. 5" />
            </label>
          </div>
          <fieldset className="loi-reasons">
            <legend>What would make the proposed $10 premium worthwhile? Select any.</legend>
            {PREMIUM_REASONS.map((r) => (
              <label key={r.id} className="loi-check">
                <input type="checkbox" checked={reasons.includes(r.id)}
                  onChange={(e) => toggleReason(r.id, e.target.checked)} />
                {r.label}
              </label>
            ))}
            <label>Other reason
              <input value={other} onChange={(e) => setOther(e.target.value)} placeholder="Optional notes" maxLength={240} />
            </label>
          </fieldset>
          <p>
            <strong>Non-binding statement:</strong> This document is only an expression
            of conditional interest for research purposes. Either party may withdraw
            or decline any later offer without penalty. No seats are reserved; no
            payment, deposit or future purchase is required. It does not create a
            contract, price guarantee, employment authorization, or certified training.
          </p>
          <div className="loi-form">
            <label>Employer representative name (for printed signature)
              <input value={signature} onChange={(e) => setSignature(e.target.value)} placeholder="Printed name" maxLength={160} />
            </label>
            <label>Date
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
          </div>
          <p className="signature-line">Signature after printing: ___________________________________</p>
          <div className="loi-print-values" aria-hidden="true">
            <p><strong>Business:</strong> {business || "________________"}</p>
            <p><strong>Contact:</strong> {contact || "________________"}</p>
            <p><strong>Email:</strong> {email || "Not supplied"}</p>
            <p><strong>Estimated seats:</strong> {seats || "Not supplied"}</p>
            <p><strong>Reasons:</strong> {[...PREMIUM_REASONS.filter((r) => reasons.includes(r.id)).map((r) => r.label), other].filter(Boolean).join("; ") || "Not selected"}</p>
            <p><strong>Representative:</strong> {signature || "________________"} · <strong>Date:</strong> {date || "________________"}</p>
          </div>
        </div>
        <div className="loi-actions">
          <button type="button" className="primary-link print-button" onClick={() => window.print()}>
            Print or save as PDF
          </button>
          <p className="fine-print">
            This worksheet is not submitted automatically. To count as FC-005
            evidence, a completed copy must be shared with FirstCert through
            a separately agreed secure contact channel. Do not include employees&apos;
            personal details or RLPS identifiers.
          </p>
        </div>
      </div>
    </main>
  );
}
