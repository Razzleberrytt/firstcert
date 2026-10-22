# FirstCert

A modern, compliance-focused training platform. Initial focus: Tennessee alcohol server training, subject to Tennessee Alcoholic Beverage Commission (TABC) approval and written clarification.

> **Project status (2026-10-22): PRE-APPROVAL / PHASE 0–1.** FirstCert is **not** offering TABC-approved training, issuing certificates, accepting enrollment, or taking payments.

## Quick start

Prerequisites: Node.js 22+ and npm.

```bash
npm install
npm run dev
```

Then visit http://localhost:3000.

## Commands

```bash
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
```

## Project map

- `app/` — Next.js App Router; an informational, non-enrollment landing page only
- `components/` — shared UI components (reserved)
- `lib/` — future application utilities (reserved)
- `docs/PRODUCT-SPEC.md` — scope, user journeys and requirement boundaries
- `docs/ARCHITECTURE.md` — proposed technical architecture and future modules
- `docs/REGULATORY-GATES.md` — mandatory approvals / unresolved questions
- `docs/ROADMAP.md` — conditional 30-day execution plan
- `tasks/` — estimated completion cards, progress rules, and ordered backlog
- `.github/ISSUE_TEMPLATE/task.md` — reusable GitHub task card
- `tests/` — initial safety/scaffolding tests
- `.github/workflows/ci.yml` — automated checks

## Governance

Keep the Tennessee Same-Day Server Training **independently verified Spec v2.0** as the governing requirements baseline; do not silently rewrite its regulatory conclusions. The **18-question TABC inquiry was sent October 21, 2026**; a written response is pending. No duplicate inquiry is needed.

Work in small pull requests: **Complete → Validate → Merge → Continue**. Do not begin another implementation card until the previous scoped change is merged or explicitly blocked. No live certification features before required approval and written confirmation.

Commercial planning assumption: one individual course at **$34.99**; all compliance-dependent operations remain provisional pending written guidance. This repository is private and proprietary; no open-source license is granted.
