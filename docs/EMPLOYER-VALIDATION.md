# Employer validation — pre-approval

**Purpose:** Let restaurant operators evaluate FirstCert's value proposition while Tennessee TABC provider/course approval is unresolved. This is a research funnel, **not** a live enrollment or payment flow.

## What is ready

- `/employers/` offers a prelaunch overview and four screening questions.
- Home page links to the employer research preview.
- A native research form is implemented with server-side Airtable persistence and explicit consent.
- Employer submissions are accepted only when the server has a valid Airtable configuration, a contact for privacy requests and `FIRSTCERT_FORM_ENABLED=true`. Otherwise the form is disabled; there is no fake submit button or simulated waitlist.

## Connecting the research form

A dedicated FirstCert Airtable base now exists. Follow [the guarded deployment and QA checklist](FC005-FORM-DEPLOYMENT.md) to add a scoped server-only Airtable token, verify privacy contact details, deploy the website and test a real write in a protected environment.

The form records business name, optional contact/email, estimated seat count, selected reasons for considering the $10 premium, staffing-delay experience and conditional purchase interest. Responses are categorized as **Interest form**, never as a sale or signed LOI. Submission requires consent to store the response; follow-up email permission is separate.

No one should publicly enable submissions before confirmed end-to-end Airtable writes and abuse controls. No employee names, dates of birth, IDs, or payment details are requested. The form, API and datastore are distinct from live student enrollment.

## Evidence standard: do not fake purchases

Research submissions and survey praise do not count as sales. During pre-approval, ask employers for a **written, expressly conditional letter of intent** describing hypothetical seat count and target $34.99/seat terms, without deposits, charges, reservations, or guarantees. An LOI is a stronger demand signal than survey enthusiasm, but **not a purchase**. Only count genuine paid transactions after all provider, curriculum, reporting, privacy, payment, and consumer-launch gates have cleared and there is an authorized course to deliver.

**Ready-to-run interview protocol:** [FC-005 three-manager buying test](FC005-THREE-MANAGER-TEST.md). This is an initial qualified-buyer screen before the larger 15–20-prospect test; no customer responses have been entered.\n\nPotential employer questions:
1. Roughly how many alcohol-serving employees do you onboard per month?
2. Have you experienced processing uncertainty or disrupted staffing due to training or permit timing?
3. Who actually chooses and pays for training — employer or employee?
4. Would an auditable provider transmission timestamp influence choosing a $34.99 course over a $24.99 competitor, assuming regulatory approval?
5. Under what specific conditions would you place an order for 3–10 seats after launch?

**Not yet verified:** Whether FirstCert may advertise any fixed submission cutoff, whether TABC returns receipt/acceptance acknowledgments, and how training results may be submitted. Do not claim a TABC receipt or state approval on the basis of an internal send log.

## Safe sequencing

**Now:** publish or privately demonstrate the research page, connect a compliant form, collect interview notes and conditional LOIs; continue unrelated design/CI work.

**After written TABC clarification:** update product specification and requirements; apply for/receive required certifications; design and test authorized course/exam/reporting/payment features.

**Only after all approvals and a deliverable exist:** invite paid employer pilots and measure actual purchases and contribution profit per development hour.

Source guidance: [TABC server training programs](https://www.tn.gov/abc/alcohol-awareness/server-training-program.html), [TABC server permit FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html).
