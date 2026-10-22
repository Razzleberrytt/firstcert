# Employer validation — pre-approval

**Purpose:** Let restaurant operators evaluate FirstCert's value proposition while Tennessee TABC provider/course approval is unresolved. This is a research funnel, **not** a live enrollment or payment flow.

## What is ready

- `/employers/` offers a prelaunch overview and four screening questions.
- Home page links to the employer research preview.
- An external feedback form link is shown only when a valid HTTPS URL is supplied at build time via `NEXT_PUBLIC_FIRSTCERT_EMPLOYER_INTEREST_FORM_URL`.
- Without the variable, there is no fake submit button, dead checkout, or simulated waitlist.

## Connecting the research form (requires a separate decision)

1. Choose a secure form provider and publish a minimal privacy disclosure before collecting any identifiable responses.
2. Ask only: restaurant/business name (optional), work email (optional), monthly new-hire count (range), past reporting delays, purchase intent at the **proposed** $34.99 price, and whether the operator would discuss a **conditional** pilot.
3. Never request employees' names, birthdates, RLPS identifiers, permit records, payment information, or training results.
4. Set `NEXT_PUBLIC_FIRSTCERT_EMPLOYER_INTEREST_FORM_URL` to the verified HTTPS form URL at build/deploy time and rebuild. Do not put API secrets in `NEXT_PUBLIC_` environment variables.
5. Test the live link and consent wording on desktop and mobile before sharing.
6. Respect the form provider's privacy/security requirements; the form has not been configured as part of this PR.

## Evidence standard: do not fake purchases

Research submissions and survey praise do not count as sales. During pre-approval, ask employers for a **written, expressly conditional letter of intent** describing hypothetical seat count and target $34.99/seat terms, without deposits, charges, reservations, or guarantees. An LOI is a stronger demand signal than survey enthusiasm, but **not a purchase**. Only count genuine paid transactions after all provider, curriculum, reporting, privacy, payment, and consumer-launch gates have cleared and there is an authorized course to deliver.

Potential employer questions:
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
