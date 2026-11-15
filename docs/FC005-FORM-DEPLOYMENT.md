# FC-005 employer evidence intake — configuration and QA

## Existing evidence store (created Oct 22, 2026)

Airtable base: **FirstCert — FC-005 Employer Evidence**

- Base ID: `appMLJ1lYZOb8srSL`
- Table: **Employer Interest**
- Table ID: `tblHDV8Ets6LL65yQ`

These IDs are identifiers, **not** authorization secrets. The table is private; the Airtable personal-access token must stay server-only.

The intake stores separate, analyzable fields:
- `Submission ID` — client-generated UUID identifying a single attempted response across network retries; Airtable upserts by this field (schema added Nov 15, 2026)\n- `Business Name`, `Contact Name`, optional `Work Email`
- `Expected Seats (12 months)` — integer seat count
- `Reasons for Premium` — multiple select (published schedule / transmission proof / employer visibility / other)
- `Other Reason`
- `Training Delay Experience` — yes/no/unsure
- `Conditional Purchase Intent` — would consider / discuss pilot / unlikely / unsure
- `Follow-up Permission` — independent opt-in
- `Evidence Stage` — always `Interest form` for web submissions
- `Submitted At` — UTC ISO timestamp stored as a date/time field

**Do not count any form submission as a sale or a signed LOI.** The `Evidence Stage` field should change to `Signed nonbinding LOI` only on review of an actual received signed artifact. Do not label form submissions reserved seats.

## Deploy gate

The current repository uses Next.js App Router with a backend route `POST /api/employer-interest`. Unlike a static HTML export, this needs a deployment environment that supports Next.js server functions.

Hosting account configuration has **not** been verified. Before public deployment:

1. Follow the [commercial hosting decision and receipts](FC005-HOSTING-DECISION.md): prefer Netlify standard Free for this initial validation funnel because its Next.js adapter supports App Router and server route handlers. Connect the **existing private GitHub repository**, not a new codebase. Verify the selected plan and commercial-use permission on account creation. Vercel Hobby is noncommercial-only and is not suitable.
2. Set a verified public research/deletion email contact. Add a scoped Airtable personal-access token with **data.records:write** granted to the above base only. Avoid broad account permissions.
3. Configure these **server-side** environment variables for the appropriate environment:
   - `AIRTABLE_PERSONAL_ACCESS_TOKEN` = scoped secret; no `NEXT_PUBLIC_` prefix
   - `AIRTABLE_BASE_ID` = `appMLJ1lYZOb8srSL`
   - `AIRTABLE_TABLE_ID` = `tblHDV8Ets6LL65yQ`
   - `FIRSTCERT_PRIVACY_CONTACT_EMAIL` = verified research contact
   - `FIRSTCERT_FORM_ENABLED` = `false` by default; switch to `true` **after** dry-run review and privacy contact verification
4. Verify the deployed employer page and the research privacy notice on mobile. Keep `FIRSTCERT_FORM_ENABLED=false` when credentials, privacy notice, or a functioning backend are absent.
5. Only enable intake when the endpoint actually saves to the correct Airtable base/table, and it is protected and monitored against spam/abuse. The current honeypot, timestamp, payload limit and same-origin check are **basic safeguards, not strong rate limiting**. Consider an edge-level rate limit or an anti-bot provider before a broadly promoted public launch.
6. Do **not** put any API token into client HTML, source, issue comments or `NEXT_PUBLIC_` variables.

## Prelaunch acceptance checks (no real customer data in synthetic test)

1. Verify public `/employers/`, `/employers/loi/` and `/privacy/` each load on iPhone and desktop, with no claims of provider approval.
2. With intake disabled, verify the page does not show a submit button and a direct POST returns HTTP 503 without saving data.
3. Configure the scoped token and enable intake in a protected preview environment only.
4. Enter a clearly fictional QA record (e.g. business `FC005 QA TEST — DELETE`): 5 estimated seats, select exactly two distinct premium reasons, choose a staffing-delay response and conditional intent, and submit after two seconds.
5. Verify HTTP **201**, visible `Research response saved`, then inspect Airtable and confirm **all** corresponding fields match the selections and `Evidence Stage` is `Interest form`. Record its `Submission ID`.\n6. In a protected test, replay the identical submission UUID with exactly the same payload and confirm that Airtable contains **one** record for that UUID rather than two. Check the returned record ID matches the first submission. Also confirm a fresh form session generates a distinct UUID. This prevents client retries from inflating the demand signal; it is **not** bot protection.
7. Confirm blank organization, zero seats, missing consent, follow-up without email, cross-origin POST, oversized payload and malformed JSON do not write a record.
8. Confirm there is no `enrollment`, `purchase`, `deposit`, `reserve seats` or `instant permit` action on the form.
9. Delete the fictional QA record from Airtable after verifying and document the proof. Do not leave a fabricated lead in the business ledger.
10. Review response volume and correct any spam/abuse issue before enabling collection publicly.
11. Share the verified employer page with actual operators and record negative responses as well as positive ones. Separately assess **signed** LOIs versus ordinary interest.

## Regulatory and reporting honesty

The October 21, 2026 18-question TABC inquiry is already sent. The planned 3 PM Central same-business-day cutoff remains **a target contingent on official guidance and testing**, not an advertised performance guarantee.

Three milestones: training completed → provider sent results → TABC issued permit. A provider send log is not proof TABC received or accepted results. No real course, exam, credential, paid enrollment or permit application workflow is enabled by this PR.

## Status ledger as of this document

- Evidence storage schema: created and empty.
- Website frontend/backend: merged into main after full CI (PR #8); actual hosted Next.js runtime not tested yet.
- Hosting: Netlify standard Free selected for pilot in [FC005-HOSTING-DECISION.md](FC005-HOSTING-DECISION.md); no Netlify account/deployment or hosted URL verified.
- Airtable API token / server configuration: **not configured**.
- Real end-to-end employer submission: **not tested yet**.
- Signed employer LOIs and paid sales: **none verified by this change**.
