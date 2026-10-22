# Technical architecture — proposed, not yet approved to implement

## Today: pre-approval starter
- Next.js 16+ App Router, TypeScript strict, React.
- No database, authentication, external API, payment provider, analytics, or student records.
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
No production personal data until privacy and threat model review. Secrets stay server-side. CI checks TypeScript, lint, unit/safety checks and production build. Dependency lockfile and reproducible installation are **an initial card**, not yet delivered by this commit.

## Minimal deployment gate
A passing build does **not** mean regulatory approval. This starter may only be previewed as pre-launch information.
