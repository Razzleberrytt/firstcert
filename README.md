# FirstCert

FirstCert is a planned online alcohol-server training and certification platform, initially focused on Tennessee.

**Status: preapproval development.** An 18-question inquiry has already been sent to the Tennessee Alcoholic Beverage Commission (TABC). Written regulatory confirmation is pending. FirstCert does not yet offer an approved course, submit state records, or issue government-recognized certificates.

## Stack
- Next.js App Router + TypeScript
- React and plain CSS (avoid unnecessary dependencies)
- Node.js 22 or newer
- Hosted database, authentication, payments, reporting and deployment choices remain subject to architecture and compliance decisions

## Run locally
1. Install Node.js 22 or newer.
2. Run: npm install
3. Run: npm run dev
4. Open http://localhost:3000

## Quality checks
- npm run typecheck
- npm test
- npm run build

## Project navigation
- docs/SPEC.md — product boundaries and functionality
- docs/ARCHITECTURE.md — architecture and data boundaries
- docs/COMPLIANCE-GATES.md — blocked capabilities and decision register
- docs/ROADMAP-30-DAYS.md — conditional four-week plan
- tasks/BOARD.md — ordered work cards with estimated hours
- tasks/CARD-TEMPLATE.md — measurable task template
- .github/ISSUE_TEMPLATE/completion-card.yml — GitHub issue cards

## Workflow
One scoped change at a time: **Complete → Validate → Merge → Continue**. Every task has a measurable outcome, estimate, time spent, next action, dependency, and explicit blocker. Never report completion solely because code was written. Pause and escalate if time spent reaches 2x estimate.

## Safety boundary
No authentic student records or payment information in development. No misleading TABC approval claims. Do not build live issuance, official reporting, or regulatory enforcement assumptions until written guidance is recorded and reviewed.

Private commercial source code. No open-source license granted.

