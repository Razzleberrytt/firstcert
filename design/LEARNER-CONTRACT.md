# FirstCert future learner storage and authorization contract

**Status 2026-11-15:** code and schema-design draft, **unapplied**. No Supabase project, database, learner signup, actual enrollment, payment, verified attendance, regulated exam, completion certificate, or TABC reporting exists. The private course-preview routes remain separate and disabled by default.

## Deliverables in this change

- `design/learner-storage-draft.sql`: draft Postgres layout for versioned course programs, minimal authenticated user references, enrollments, lesson reviews, instructor/server evidence, exam attempts, separate roster submissions, and audit records with SQL trigger-enforced append-only ordinary DML.
- `lib/learner/lifecycle.ts`: pure transition contracts for a future trusted backend; refuses enroll/start/verify without a version-matching, positively authorized program and independent verification references.
- `tests/learner-contract.test.mjs`: executable gates for invalid transitions, missing authorizations, unverified instruction, practice-vs-exam distinctions, report acceptance without state receipt, and closed client access.

Nothing in this contract authenticates users, verifies a record against an authority, or opens any student endpoint. **The strings in the model are not verified documents merely because a test passes.** A future server must validate every evidence reference against a trusted record and verify current regulatory authority before making a decision. The owner-requested educational preview must never populate these tables as though it were official training.

## Data and access design

**Private schema:** all eight tables are in `firstcert_private`, not `public`. All enable row-level security. Schema/table/sequence access is explicitly revoked from `public`, `anon`, and `authenticated`. There are no client policies and no permission to self-assign course approval, mark a completion, modify exam results or claim a TABC response. This is intentional: no direct browser access will be added without a separate security review.

**Authentication:** future learner accounts refer to `auth.users(id)`, but no Supabase Auth project has been provisioned. An authenticated user is not necessarily permitted to enroll, pay, or access regulated training. Only an approval-controlled server API should mutate regulated tables. Never expose the Supabase secret or service role key to a client, and never use editable user metadata for authorization.

**Minimization:** do not duplicate names, birth dates, SSNs, address or payment details in the draft learner account. Confirm if TABC needs additional identification before adding sensitive columns. Obtain data retention, deletion, inspection and rights requirements before a live record is written.

**Durability:** use a real database, transactions and backup/restore testing. A browser counter or signed cookie is not a durable, independently audited record. Append-only **ordinary SQL DML** is now enforced by private-schema trigger functions on `instruction_events` and `audit_events`: UPDATE, DELETE and TRUNCATE are rejected, while INSERT remains allowed. Even a superuser's normal UPDATE/DELETE/TRUNCATE is rejected in the disposable test. This is **not tamper-proof**: table owners and superusers can disable triggers, issue arbitrary INSERTs, or alter schema. Production requires restricted database ownership, trusted actor attribution, external append-only audit replication, backup/restore tests, retention/deletion policies, and reliable migrations.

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

## Append-only evidence hardening (2026-11-16)

The **still-unapplied** draft SQL now installs four triggers: row-level UPDATE/DELETE guards and statement-level TRUNCATE guards for both `firstcert_private.instruction_events` and `firstcert_private.audit_events`. Each invokes a private invoker-rights PostgreSQL trigger function with an empty `search_path`; PUBLIC/anonymous/authenticated function execute grants are revoked.

The disposable PostgreSQL CI suite deliberately attempts all three mutation forms as its test superuser and a TRUNCATE from a test-only role with direct table TRUNCATE privilege. Those attempts must fail without altering the original events. The suite also verifies valid additional INSERTs succeed, the expected four triggers exist, the function is not SECURITY DEFINER, and anonymous/authenticated roles cannot invoke it.

**Known limits:** This controls ordinary SQL operations while triggers are installed. It is not WORM storage, an audit hash chain, a state-approved training record or a cross-system delivery guarantee. A privileged operator can disable/drop triggers or forge inserted metadata; the proposed future application service needs dedicated least-privilege access, database integrity monitoring and durable off-site logging. Privacy/retention requirements may eventually require a controlled redaction process that does not silently rewrite historical evidence. This change creates **no API route, account, enrollment or database outside temporary CI**.

## Future learner read isolation — separate and unapplied (November 16, 2026)

The additional **`design/learner-read-access-draft.sql`** is a *second design experiment* kept separate from the deny-all base learner schema. It is NOT a deployment migration or an enabled account system. Its hypothetical `firstcert_learner_reader` database role has `NOLOGIN`, `NOINHERIT`, no RLS bypass, and carefully limited **SELECT-only column grants** on learner account, enrollment and lesson-review tables. It cannot read exam attempts, course authorization, instruction evidence, reporting receipts or audit events. Existing `anon` and `authenticated` roles keep their private-schema access revoked.

Three `SELECT` RLS policies restrict those rows to `auth.uid()`, and lesson reviews require a matching enrollment owner. The disposable PostgreSQL suite now supplies *synthetic* signed-in-subject claims through a CI-only `auth.uid()` stand-in. It verifies two fictional learner IDs cannot retrieve each other's accounts, enrollments, or lesson reviews; a missing subject sees zero rows; the reader cannot fetch protected columns, insert/update/delete, or access sensitive tables. The tests execute real PostgreSQL queries, not merely regular-expression checks.

**Critical authentication caveat:** the synthetic PostgreSQL fixture does **not** verify a JWT, and direct database connections can alter the simulated `request.jwt.claim.sub` setting. The future read role MUST NEVER be exposed through PostgREST/Data API, browser credentials, unrestricted SQL, or a shared/SQL-injectable backend connection. Row isolation is valid only if a separately implemented trusted service verifies and binds the user identity correctly, uses transaction-scoped context with carefully reset pooled connections, and prevents clients from choosing the database role or JWT claims. This is a deliberate *database-policy contract*, **not a completed secure server API or production authentication design**. Before deployment, decide whether to use signed end-user Supabase Auth context directly or a separate server-only mechanism and retest authorization end-to-end.

No learner route, account signup, course access, verification, enrollment, exam, payment, certificate, roster, or hosted database was enabled. Provider approval, course-version and instructional-delivery authorization remain unresolved.

## Future verified learner access tokens — offline contract (November 16, 2026)

`lib/learner/verified-session.ts` now contains a **server-only-by-use, unapplied JWT verification contract** for a future approved Supabase Auth integration. It uses the maintained, exact-version-pinned `jose` library rather than implementing signature primitives. Its public-key resolver derives a **fixed HTTPS JWKS endpoint from a trusted 20-character Supabase project reference**, not from client-provided URLs, `jku` token headers or metadata. It accepts only asymmetrically signed `ES256` and `RS256` JWTs; verify also pins the exact project issuer and `authenticated` audience. Token parsing is length-bounded. Required signed claims include user `sub`, `exp`, `iat`, role and `session_id`. Both user and session must be UUIDs, role must equal `authenticated`, and `is_anonymous` must explicitly equal `false`. Two-hour max token age and a three-second clock tolerance are independent safeguards. Signatures are checked **before** any signed claim is accepted.

Even after successful JWT verification, the contract **fails closed** unless an injected, separately trusted server-owned `isActiveSession({userId,sessionId})` check returns true. This must eventually query an authoritative, current session record, validate user/session ownership, account state and revocation; **no such service exists yet**. It is not sufficient to trust `user_metadata`, stale JWT `app_metadata`, a preview password, test fixture claims or a database-setting string. The production authentication layer must implement current account-recovery, MFA/abuse policy, replay and token theft response, session revocation, transaction-bound database identity and relevant privacy requirements. There is intentionally no public API route, learner login, Auth project URL, signup UI, Supabase secret or database connection.

`tests/verified-learner-session.test.mjs` produces disposable cryptographically signed ES256 synthetic JWTs using locally generated test keys. It verifies good-token acceptance with a synthetic active-session callback; forged signatures, changed identity, wrong issuer/audience/role, anonymous users, expired or future/aged tokens, malformed headers, invalid UUIDs, revoked sessions and liveness-check exceptions are rejected. The tests do **not** exercise a hosted Supabase issuer or prove session revocation. The existing separate PostgreSQL test continues to validate the proposed two-learner RLS restrictions.

**Before any deployment:** provision a separately approved nonproduction Supabase project; use its official Auth library or HTTPS JWKS, verify active sessions server-side, implement a trusted server gateway that binds the verified identity into non-bypass RLS transactions (never let an HTTP caller choose SQL roles or JWT claims), and run independent integration, penetration, recovery and privacy tests. Regulatory permission is still required before any enrollment or training.

Reference: https://supabase.com/docs/guides/auth/jwts ; https://supabase.com/docs/guides/auth/sessions ; https://supabase.com/docs/guides/auth/signing-keys

## Transaction-scoped verified learner reads — offline gateway (2026-11-16)

`lib/learner/read-gateway.ts` now **composes the existing cryptographic token verifier with the hypothetical read-only PostgreSQL role** through a typed, injectable, exclusively checked-out database connection interface. This does NOT instantiate a database pool, create a real learner endpoint, or enable enrollment. A future server must explicitly supply an owner-configured trusted project reference, pinned public key resolver, real active-session authority, and a privately provisioned pool.

On each requested read the gateway verifies the JWT signature, trusted issuer, expiry, non-anonymous user identity, and independently checked active `session_id` **before acquiring a database connection**. Invalid or revoked sessions return no data and use no database connection. Valid reads use `BEGIN TRANSACTION READ ONLY`, `SET LOCAL ROLE firstcert_learner_reader`, then bind the verified UUID with parameterized `set_config('request.jwt.claim.sub', $1, true)`. Fixed SELECT projections expose only account, enrollment and lesson-review fields, with explicit user-ID filters **and** PostgreSQL RLS ownership checks. The gateway never accepts a caller-chosen target user ID, database role, SQL identifier, projection or SQL query.

The client is exclusive until COMMIT/ROLLBACK, and SELECTs are executed sequentially on that same transaction-bound connection. On ANY error, the gateway attempts ROLLBACK and marks the connection for removal from the pool, even if rollback succeeds, so potentially tainted state cannot leak to another caller. It checks returned user/enrollment ownership as an extra protection against misconfigured drivers and policy changes. A successfully completed transaction returns a whitelisted, read-only-shaped snapshot. A successful commit resets the transaction-local role and subject before the connection can be reused.

**Executable proofs:** unit tests use actual synthetic ES256-signed JWTs and a deliberately instrumented mock exclusive connection to test good and bad token paths, concurrent independent subjects, transaction order, parameter binding, permitted projections, rollback/discard and unexpected-owner rejection. The disposable PostgreSQL 16 CI harness additionally opens **one physical psql connection** for multiple sequential transaction-scoped reads: synthetic learner A, no subject, then synthetic learner B. The test asserts each sees only its own RLS-protected records and that both `current_user` and `request.jwt.claim.sub` revert after COMMIT. It is not an actual production database client integration test.

**Important limitations:** the gateway has **no live `pool` instance, no production `isActiveSession` implementation, no Next.js route or public login**, and the reader-role schema remains an unapplied draft. Direct SQL clients who can set their own JWT claim can impersonate anyone; **never expose the underlying database or this privileged role to browsers, attackers, SQL injection, or the Supabase Data API**. The future database login must be narrowly scoped, exclusively pooled, securely provisioned, authorized to SET LOCAL ROLE only to the intended role, and audited. A future hosted integration must test real Supabase Auth semantics, session revocation, transaction poolers, least privilege, unexpected query results, operational failure modes, volume limits/pagination and privacy/retention before exposure. Verified identity alone never grants authority to take regulated training.

## Verified-session existence lookup — offline Auth gate (November 16, 2026)

The new `lib/learner/session-liveness.ts` contains an **unconfigured, backend-only** active-session checker to supply the required `isActiveSession` callback to `verified-session.ts`. It uses an exclusively held trusted SQL connection, `BEGIN TRANSACTION READ ONLY`, `SET LOCAL ROLE firstcert_auth_session_reader`, and a **fixed parameterized** query checking `auth.sessions.id = signed session_id`, `auth.sessions.user_id = signed sub`, and `not_after` being null or later than the current database statement timestamp. Only an exact PostgreSQL boolean `true` is accepted. It commits and releases on success; any query/permission/connection error denies access, attempts rollback and discards the affected connection. The query is invoked **only after** cryptographic JWT verification, not directly from user-chosen UUIDs.

`design/learner-session-access-draft.sql` remains **unapplied**. It describes a different non-login, non-RLS-bypass database role with only three column-level SELECT grants (`id`, `user_id`, `not_after`) on `auth.sessions`. It grants no auth.users, refresh-token, user identity, student, exam, lesson or reporting data and no write privileges. A trusted backend database login still needs carefully reviewed narrow permissions to assume that role; never hand SQL connections, role selection or claims to browsers.

The disposable PostgreSQL 16 fixture approximates only the Auth users/session columns needed for the contract. Real database tests verify matching sessions pass, mismatched owners / deleted sessions / expired sessions fail, and that authenticated/anonymous users and learner reader roles have no direct access to Auth sessions. They verify that the checking role cannot read private Auth columns, change sessions or read FirstCert learner records. Separate Node.js tests compose **real synthetic ES256-signed access tokens → the Auth session checker → the transaction-scoped learner-data gateway**, verifying revocation, expiry, wrong-owner denial, outages and rollback/discard behavior. This is a mixed offline integration test with instrumented pool doubles, **not** a connection to a hosted Supabase project.

**Operational limitations:** Hosted Supabase may enforce different `auth.sessions` permissions, schema, pruning/refresh semantics and session-expiry behavior; test these before any actual use. Row existence and `not_after` are not a substitute for all current user status, MFA assurance, anonymous/enrollment authorization, password-change policies or legal approval. There is a brief interval between checking a session and reading learner records; the test adapter does not prove instantaneous cross-connection revocation. Authentication and session checking require dedicated backend credentials, TLS, SQL-injection prevention, pool reset verification, monitoring and rate limiting. No project, live connection, private deploy, signup UI, public route or regulated learner data is configured.
