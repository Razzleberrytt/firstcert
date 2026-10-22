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
          <h1 id="employer-heading">Your next hire needs clarity, not another mystery deadline.</h1>
          <p className="lead">
            We are researching a simple online alcohol-server training experience
            with an understandable process and better visibility into when results
            are actually submitted. We want restaurant employers to help shape it.
          </p>
          <p className="note" role="status">
            <strong>Research stage only.</strong> FirstCert is not a TABC-approved
            training program. There is no available course, enrollment, certificate,
            purchase, or reservation. Proposed reporting features depend on written
            guidance and approval from Tennessee regulators.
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
            <p>A timestamped provider-side transmission record, if the reporting workflow is authorized. Sending does not prove state acceptance.</p>
          </article>
          <article>
            <span className="feature-number">03 · State-controlled</span>
            <h2>Permit issued by TABC</h2>
            <p>The state makes the eligibility and issuance decision. FirstCert cannot promise the approval date.</p>
          </article>
        </section>

        <section className="research-panel" aria-labelledby="pilot-heading">
          <p className="eyebrow">Employer research</p>
          <h2 id="pilot-heading">Would this be worth $34.99 per employee?</h2>
          <p>
            $34.99 is a <strong>proposed research price</strong>, not a current offer.
            We want to hear from employers who onboard servers and compare training options.
            No commitment, payment, or employee information is requested at this stage.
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
