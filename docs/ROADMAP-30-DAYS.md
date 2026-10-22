# 30-day delivery plan (conditional)
Start: 2026-10-22 | Target checkpoint: 2026-11-21

The objective is a tested, launch-ready architecture and demonstrable product foundation within 30 days. Public certification sales and official issuance remain conditional on TABC's written decisions and other required approvals. Do not promise launch if approvals do not arrive.

## Week 1 — Plan fast, build immediately
Day 1: repository structure, architecture/spec baseline, issue workflow, landing shell.
Days 2–3: dependency lockfile, CI, design system, accessibility basics.
Days 4–5: informational site pages, disclosures and mobile UX.
Days 6–7: mock user journey and quality checkpoint.

## Week 2 — Learner prototype
Mock user flow, sample lesson navigation, in-memory progress, resume and non-official quizzes. No real PII, live payment or regulated course claims.

## Week 3 — Operations and reliability prototype
Synthetic admin dashboard, fake reporting receipts, access controls on prototypes, incident scenarios, end-to-end tests. Select production vendors only after threat/privacy and compliance review.

## Week 4 — Validation and regulatory decision
Accessibility sweep, mobile/browser QA, security checklist, release candidate demo, operations runbooks, documented compliance mapping when response arrives. Scope authorized changes separately. Final result: honest go/no-go decision.

## Scheduling rules
- One small card in development and at most one card under verification.
- Fix and merge the active card before admitting another.
- Start the next card after verification of the last merge.
- Log estimate, actual hours, remaining estimate, next action and last-progress timestamp.
- Escalate at 2x estimated effort or after 24 hours with no verifiable change.
- External dependency = BLOCKED, not 99% complete.
- Do not equate a drafted document, failing check or open PR with merged work.

See tasks/BOARD.md for sequenced cards.

