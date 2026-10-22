# FirstCert — Product specification draft (v0.1)
Date: 2026-10-22
Owner: FirstCert
Stage: preapproval

## Product goal
Deliver a mobile-first, accessible, trustworthy Tennessee alcohol-server training platform that can eventually support compliant enrollment, instruction, assessment, reporting, payments, and operational oversight. No approval or issuance capability is assumed.

## Scope boundaries
Phase 0/1 may build: public informational landing page, static demo lessons, non-official sample quiz, design system, accessibility tests, mock-only learner journey, data schema drafts, secure architecture plans, admin wireframes.
Blocked pending written regulatory answers: representation as a TABC-approved training provider, selling an official certification course, live mandated assessments, official completion/certificate/permit claims, state reporting integrations, and launch of a production enrollment service.

## Candidate user journeys (design only)
1. Visitor finds pricing, eligibility, FAQ, terms, privacy and clear provider status.
2. Learner registers and verifies their account (no production PII until legal/security review).
3. Learner enrolls through hosted checkout when authorized.
4. Learner completes modules with reliable progress and interruption recovery.
5. Learner completes regulated assessment when requirements are confirmed.
6. Provider handles eligibility, attempts, exceptions, records and state reporting only in accordance with written guidance.
7. Admin audits the transaction and training history with role-based access.

## Provisional requirements
- Single proposed individual price: $34.99. Do not collect payment in preapproval.
- Draft instruction duration: 230 minutes. This is a planning baseline, not a claim of authorization.
- Draft exam threshold: 70%; second-exam constraints require exact confirmed implementation.
- Draft weekday reporting target: 3:00 PM Central cutoff, 5:00 PM Central submission. Both are hypotheses pending written clarification.
- Accessibility: semantic HTML, captions/transcripts where required, keyboard paths, visible focus, usable mobile layouts, contrast checks.
- Evidence: enrollment authorization, lesson completion proofs, assessment version/attempt results, audit timestamps, export reconciliation, incident history.
- Reliability: idempotent operations, server-side enforcement, recovery of interrupted sessions, privacy-minimal retention.

## Nonfunctional acceptance
- No approval representations in preapproval build.
- Build, typecheck, unit tests and accessibility audit pass.
- No payment-card storage or credentials committed.
- Sensitive operations have appropriate authorization, auditing and error handling before production.
- Incident response, backups, retention and data deletion documented before live enrollment.

## Explicit exclusions from current build
Course curriculum completion, regulated exam delivery, state reporting, certificate issuance and production student intake. These are decisions gated by TABC's response and legal/regulatory confirmation.

Change control: amend this document and docs/COMPLIANCE-GATES.md before implementation of regulated workflows.

