import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Employer Research Privacy | FirstCert",
  description: "How FirstCert uses voluntary prelaunch employer feedback.",
};

const contact = process.env.FIRSTCERT_PRIVACY_CONTACT_EMAIL;
const contactReady = Boolean(contact && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact));

export default function PrivacyPage() {
  return (
    <main className="page">
      <div className="container research-panel privacy-panel">
        <Link href="/employers/">← Employer research</Link>
        <p className="eyebrow">FirstCert · Prelaunch</p>
        <h1>Employer research privacy notice</h1>
        <p>
          FirstCert is researching whether Tennessee restaurant employers would
          value a proposed training service. FirstCert is not an approved provider,
          is not selling courses, and is not collecting student records.
        </p>
        <h2>What we collect</h2>
        <p>
          If the form is enabled and you choose to submit it, we collect your business
          name, estimated training seats over 12 months, selected reasons for considering
          a $10 price premium, whether reporting delays have affected your staffing,
          your conditional interest level, and the time of your response.
          Your name and work email are optional unless you ask us to follow up.
        </p>
        <h2>Why and where</h2>
        <p>
          We use responses to evaluate demand, compare customer needs, and, with
          separate permission, contact employers about the proposed service.
          Responses are stored in a private Airtable research database accessible to
          authorized FirstCert administrators and processed by Airtable as a service provider.
          We do not treat an interest response as a seat reservation or a purchase.
        </p>
        <h2>How to withdraw</h2>
        <p>
          You can ask to review or delete your response and opt out of follow-up
          by contacting the research team using the address below. We will retain
          research records only while needed for this feasibility assessment and
          delete or de-identify them when the assessment is finished, subject to any
          legally required retention. Do not include employee names, permit IDs,
          dates of birth, or payment details in your response.
        </p>
        {contactReady ? (
          <p className="privacy-contact">
            Research contact: <a href={`mailto:${contact}`}>{contact}</a>
          </p>
        ) : (
          <p className="form-pending">
            Employer response collection is disabled until a verified research
            contact is configured.
          </p>
        )}
        <p className="fine-print">Notice version: October 22, 2026. No payment or certificate offered.</p>
      </div>
    </main>
  );
}
