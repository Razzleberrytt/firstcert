# Technical architecture — proposed, not yet approved to implement

## Today: pre-approval app and separately gated reviewer studio
- Next.js 16+ App Router, TypeScript strict, React.
- Existing server-only employer research Airtable integration, disabled pending deployed configuration.
- Private course studio: environment-disabled by default, password + signed httpOnly preview cookie when explicitly configured; local lesson reviews plus server-calculated practice scores in session-bound signed cookies. This is **not production learner authentication** and has no student records, payment, certificate or reporting.
- Public page is explicitly pre-launch and set `noindex` during private preparation.
- One process / one repository. No unnecessary service mesh.

## Future modules (design placeholders only)
```
app/              public shell and future approved learner experience
components/       accessible UI primitives
lib/              pure helpers, server-side boundary (future)
docs/             authoritative product, compliance and threat model records
tests/            automated checks
tasks/            tracked delivery cards
.github/          CI and templates
```

Possible future layers **after** approval:
1. Authentication with secure sessions and least privilege.
2. Relational persistence for enrolled learners, approval/versioned curricula, permitted exam attempts, immutable audit events, provider reports and retention.
3. Course player built from reviewed, versioned instructional content.
4. Server-controlled examination restrictions; tamper-resistant evidence and human escalation.
5. Reconciliation of reporting submissions; no false 'instant' receipt guarantee.
6. Provider-side operational review, refunds, support and record retrieval.

## Decisions not yet made
Hosting, DB, auth, payment processor, event schema, delivery and reporting interface, TABC-specific flows, backup/retention, accessibility testing regime, incident-response and approved course requirements.

## Security and quality baseline
No production personal data until privacy and threat model review. Secrets stay server-side. CI checks TypeScript, lint, unit/safety checks and production build. The npm dependency lockfile is committed. CI uses `npm ci` on Node 22 to fail if the lockfile and manifest drift; this controls dependency resolution but does not replace security auditing, patch reviews or runtime testing.

## Minimal deployment gate
A passing build does **not** mean regulatory approval. This starter may only be previewed as pre-launch information.

## Preapproval internal course preview

Course authoring data live in `lib/course/curriculum.ts` and `lib/course/practice-exam.ts`. Private route and reviewer UI live at `app/course-preview/`. `app/api/course-preview/session` provides password-gated 8-hour HMAC sessions only when `FIRSTCERT_COURSE_PREVIEW_ENABLED=true` plus strong server-only secrets. Both the API and protected route fail closed. This capability is for internal educational review, **not regulated learners**. Do not turn on publicly without additional edge access restriction, brute-force protection and runtime QA.

Future production course needs a separately reviewed threat model, auth/identity checks, tamper-resistant learning progress, defensible attendance-time evidence and accommodations, locked exam item bank, approved instructor supervision, retention/audit trail, support/refunds, regulatory authorization, and verifiable state roster delivery. Browser localStorage and a browser-visible quiz are insufficient for any of these.

## Future production learner data — contract drafted, not deployed

The new [learner contract](../design/LEARNER-CONTRACT.md) describes a deny-by-default private Postgres schema and tested pure state transitions for authentic learner enrollment, attendance evidence, qualifying exams, independent signoff and provider roster receipts. The SQL is **unapplied** and no database, Supabase Auth, learner account, or real course-progress record exists. The preview practice grades remain a separate noncredit cookie-only demonstration.

## Internal editorial review and evidence crosswalk

The private [editorial audit](../app/course-preview/audit/page.tsx) derives an inspectable 14-topic section-to-source pointer matrix and content inventory from versioned lesson files; reviewer notes are optional browser-local JSON exports. This is not an official curriculum approval dossier or an independent validation of legal/source accuracy. Eight unresolved gates are displayed with no mechanism to mark them state-approved. Preview-only, no persistent learner data.
