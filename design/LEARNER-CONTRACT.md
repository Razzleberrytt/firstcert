# FirstCert future learner storage and authorization contract

**Status 2026-11-15:** code and schema-design draft, **unapplied**. No Supabase project, database, learner signup, actual enrollment, payment, verified attendance, regulated exam, completion certificate, or TABC reporting exists. The private course-preview routes remain separate and disabled by default.

## Deliverables in this change

- `design/learner-storage-draft.sql`: draft Postgres layout for versioned course programs, minimal authenticated user references, enrollments, lesson reviews, instructor/server evidence, exam attempts, separate roster submissions, and append-only-intended audit records.
- `lib/learner/lifecycle.ts`: pure transition contracts for a future trusted backend; refuses enroll/start/verify without a version-matching, positively authorized program and independent verification references.
- `tests/learner-contract.test.mjs`: executable gates for invalid transitions, missing authorizations, unverified instruction, practice-vs-exam distinctions, report acceptance without state receipt, and closed client access.

Nothing in this contract authenticates users, verifies a record against an authority, or opens any student endpoint. **The strings in the model are not verified documents merely because a test passes.** A future server must validate every evidence reference against a trusted record and verify current regulatory authority before making a decision. The owner-requested educational preview must never populate these tables as though it were official training.

## Data and access design

**Private schema:** all eight tables are in `firstcert_private`, not `public`. All enable row-level security. Schema/table/sequence access is explicitly revoked from `public`, `anon`, and `authenticated`. There are no client policies and no permission to self-assign course approval, mark a completion, modify exam results or claim a TABC response. This is intentional: no direct browser access will be added without a separate security review.

**Authentication:** future learner accounts refer to `auth.users(id)`, but no Supabase Auth project has been provisioned. An authenticated user is not necessarily permitted to enroll, pay, or access regulated training. Only an approval-controlled server API should mutate regulated tables. Never expose the Supabase secret or service role key to a client, and never use editable user metadata for authorization.

**Minimization:** do not duplicate names, birth dates, SSNs, address or payment details in the draft learner account. Confirm if TABC needs additional identification before adding sensitive columns. Obtain data retention, deletion, inspection and rights requirements before a live record is written.

**Durability:** use a real database, transactions and backup/restore testing. A browser counter or signed cookie is not a durable, independently audited record. Append-only *intent* in this draft is not enforced against privileged modifications; production requires controlled write roles, immutable evidence design, rigorous audit protection and reliable migrations.

**Approval:** `course_versions.state = 'authorized'` is only a database label subject to future reviewer validation. Require documentary evidence of provider authorization, specific course/version, delivery/supervision approval, permissible examination conditions, reporting method, and approved instructional time **before** enabling live enrollment.

**Reporting:** provider submission `transmitted` is not proof of acceptance. `accepted` must have a verified state receipt reference. Even an accepted course roster does **not** mean a state permit was issued. Keep permit issuance separate from training records.

## Required integration sequence, NOT YET DONE

1. Obtain written TABC clarification of 0100-08 instruction-length discrepancy and accepted online supervision/instruction/exam/reporting model, along with provider and course authorization, as required.
2. Get explicit owner approval for which connected Supabase organization and any quoted charges. No Supabase project was created in this change. Do not assume a $0 project or invent database credentials.
3. On the chosen project, review current Supabase changelog/docs and threat model, create a versioned migration via current Supabase CLI, apply to a **nonproduction test project**, and test actual table constraints, grants, RLS and cross-user isolation. Then submit for independent review. The standalone draft SQL in this folder is **not** a generated CLI migration and must not be run blindly in production.
4. Build real email/account recovery/MFA policy where applicable, restricted server endpoints, identity proof, authenticated session checks, database transactions and replay-safe writes. Never expose approval flags or service credentials to learners.
5. Create approved-duration instruction/media, supervision, real exam blueprint with protected question delivery, permitted second exam handling, instructor signoff, event reconciliation, records retention and privacy deletion flows; run full E2E/accommodation/accessibility/security tests.
6. Only after independent regulatory approval and platform release checks: enable real enrollment, payment/refund operations, provider reporting, receipt reconciliation, and customer support. Keep stage-by-stage status honest.

## Verification evidence

Unit tests run in GitHub Actions without any real learner record or database connection. TypeScript check, lint, tests and build must all pass. **This verifies the model behavior and structural SQL safeguards, not that SQL was actually executed or that any state approval exists.**

Sources consulted:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/api/securing-your-api
- https://supabase.com/changelog.md
- Tennessee Chapter 0100-08 and the project's separate regulatory gate register.
 

## Disposable PostgreSQL execution test (2026-11-16)

The draft schema is now exercised **without provisioning any hosted database** in a separate GitHub Actions job (`learner-db-contract`). The job launches a throwaway PostgreSQL 16 container, creates synthetic `auth.users` and minimal role stubs, executes `design/learner-storage-draft.sql`, then performs actual database queries. It asserts eight private tables, RLS on each table, no browser client policies/grants, denied anonymous/authenticated SQL access, denied inserts/reads for a deliberately table-granted non-bypass role under RLS, and checked constraints for approval references, FK integrity, verified completion, exams, evidence JSON and state reporting receipts.

Run locally **only** against a disposable database named exactly `firstcert_contract` on loopback with a dedicated throwaway PostgreSQL superuser and `FIRSTCERT_ALLOW_DISPOSABLE_DB_CONTRACT=yes`:

```shell
node scripts/learner-db-smoke.mjs
```

The script refuses a target with any other database name, host, user or missing opt-in, and **creates test roles and a synthetic auth table**. Do not run it against a shared PostgreSQL instance. The CI container and its records are discarded after the job.

**What this proves:** the checked schema and constraints work in disposable vanilla PostgreSQL 16, and client access is closed under the synthetic role model.

**What it does not prove:** hosted Supabase compatibility (extensions, built-in roles, ownership/default grants, Data API settings, version differences), secure future service-role endpoints, least-privilege app access, authoritative approval evidence, immutable audit records, a privacy/retention policy, or backup/restore. These still require independent verification and a separately approved nonproduction hosted project before any live learner storage. The draft is *not* a versioned Supabase migration and was **not applied** to any real account. Supabase CLI v3 changed local/hosted defaults in November 2026; follow current CLI help rather than copying old v2 migration instructions verbatim.
