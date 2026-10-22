import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "For Restaurant Employers | FirstCert (Prelaunch)",
  description:
    "Help shape a proposed Tennessee alcohol server training experience for restaurant employers. FirstCert is not yet approved and cannot accept enrollments or payments.",
};

const candidateUrl = process.env.NEXT_PUBLIC_FIRSTCERT_EMPLOYER_INTEREST_FORM_URL;
const interestFormUrl = (() => {
  if (!candidateUrl) return null;
  try {
    const parsed = new URL(candidateUrl);
    return parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
})();

export default function EmployerInterestPage() {
  return (
    <main className="page">
      <div className="container">
        <header className="brandbar">
          <Link className="brand brandlink" href="/" aria-label="FirstCert homepage">
            First<span>Cert</span>
          </Link>
          <span className="status">Pre-approval research</span>
        </header>

        <section className="hero" aria-labelledby="employer-heading">
          <p className="eyebrow">For Tennessee restaurant operators</p>
          <h1 id="employer-heading">Tennessee server training that shows its work.</h1>
          <p className="lead">
            FirstCert is designing an online alcohol-server training experience with
            published reporting targets, transparent status milestones, and
            no confusion between a training certificate and a state-issued permit.
            We&apos;re asking restaurant employers whether that clarity is worth a premium.
          </p>
          <p className="note" role="status">
            <strong>Research stage only.</strong> FirstCert is seeking clarification about Tennessee&apos;s certification process
            and is not a TABC-approved training provider. Training is not yet
            available for purchase. No courses, enrollments, certificates, payments
            or seat reservations are offered. Any reporting commitments require
            regulatory confirmation and operational testing.
          </p>
        </section>

        <section className="features" aria-label="Proposed status milestones">
          <article>
            <span className="feature-number">01 · Planned</span>
            <h2>Training complete</h2>
            <p>Clear evidence of course completion if the course receives approval. This is not a state permit.</p>
          </article>
          <article>
            <span className="feature-number">02 · Under review</span>
            <h2>Results transmitted</h2>
            <p>Our target is a published 3 PM Central business-day cutoff and same-business-day transmission, plus a provider-side send record, but neither is guaranteed or available yet. Sending is not state acceptance.</p>
          </article>
          <article>
            <span className="feature-number">03 · State-controlled</span>
            <h2>Permit issued by TABC</h2>
            <p>TABC controls permit approval and timing. FirstCert never promises it.</p>
          </article>
        </section>

        <section className="research-panel" aria-labelledby="pilot-heading">
          <p className="eyebrow">Employer research</p>
          <h2 id="pilot-heading">$34.99 per seat — is the difference worth $10?</h2>
          <p>
            Our <strong>proposed</strong> price is $34.99 per seat, including the
            $15 state training registration fee. The separate $20 TABC permit
            application fee would be paid to the state and is not included.
            These are planning terms, not a current offer.
          </p>
          <p>
            Responsible Training advertises $24.99 including the training
            registration fee. We&apos;re testing whether employers will pay
            an extra $10 for a clearly published reporting schedule and
            documented provider submission. No commitments or payments are due.
          </p>
          <ul className="research-questions">
            <li>How often do you onboard new alcohol-serving employees?</li>
            <li>Have training-reporting delays ever complicated a shift or start date?</li>
            <li>Would verifiable submission information matter at a roughly $10 premium?</li>
            <li>If officially approved, would you consider a small paid pilot?</li>
          </ul>
          {interestFormUrl ? (
            <a
              className="primary-link"
              href={interestFormUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Share employer feedback ↗
            </a>
          ) : (
            <p className="form-pending">
              Employer feedback form is not yet connected. This is a preview,
              not an active sign-up or waitlist.
            </p>
          )}
          <p className="fine-print">
            You can also <Link href="/employers/loi/">prepare a printable,
            non-binding employer letter of intent</Link> describing an estimated
            seat count and why the proposed offer interests you. Filling it out
            does not reserve seats or transmit any information to FirstCert.
          </p>
          <p className="fine-print">
            Please do not submit employees&apos; personal information, RLPS IDs, or
            other sensitive records through an interest survey.
          </p>
        </section>

        <footer>
          <Link href="/">← Back to FirstCert</Link> · © {new Date().getFullYear()} FirstCert
          {" "}· Prelaunch information only · Not affiliated with or approved by TABC.
        </footer>
      </div>
    </main>
  );
}
