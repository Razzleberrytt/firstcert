# FirstCert

A modern, compliance-focused training platform. Initial focus: Tennessee alcohol server training, subject to Tennessee Alcoholic Beverage Commission (TABC) approval and written clarification.

> **Project status (2026-10-22): PRE-APPROVAL / PHASE 0–1.** FirstCert is **not** offering TABC-approved training, issuing certificates, accepting enrollment, or taking payments.

## Quick start

Prerequisites: Node.js 22+ and npm.

```bash
npm ci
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
npm run smoke:course   # requires a successful production build
```

## Project map

- `app/` — Next.js App Router; prelaunch pages, printable LOI, gated employer research form/API, and a **disabled-by-default private course studio**. No regulated training, enrollment, official exams or payments
- `components/` — shared UI components (reserved)
- `lib/` — future application utilities (reserved)
- `docs/PRODUCT-SPEC.md` — scope, user journeys and requirement boundaries
- `docs/FC005-FORM-DEPLOYMENT.md` — employer research storage, secure environment setup and end-to-end QA
- `docs/ARCHITECTURE.md` — proposed technical architecture and future modules
- `docs/REGULATORY-GATES.md` — mandatory approvals / unresolved questions
- `docs/ROADMAP.md` — conditional 30-day execution plan
- `tasks/` — estimated completion cards, progress rules, and ordered backlog
- `.github/ISSUE_TEMPLATE/task.md` — reusable GitHub task card
- `tests/` — initial safety/scaffolding tests
- `.github/workflows/ci.yml` — reproducible `npm ci` checks using the committed `package-lock.json`

## Governance

Keep the Tennessee Same-Day Server Training **independently verified Spec v2.0** as the governing requirements baseline; do not silently rewrite its regulatory conclusions. The **18-question TABC inquiry was sent October 21, 2026**; a written response is pending. No duplicate inquiry is needed.

Work in small pull requests: **Complete → Validate → Merge → Continue**. Do not begin another implementation card until the previous scoped change is merged or explicitly blocked. No live certification features before required approval and written confirmation.

Commercial planning assumption: one individual course at **$34.99**; all compliance-dependent operations remain provisional pending written guidance. This repository is private and proprietary; no open-source license is granted.

## Employer validation funnel — disabled until securely connected

The `/employers/` route introduces a conditional `$34.99`/seat value hypothesis.
The optional research intake uses a **server-only** Airtable API token. It never collects
payment data or enrolls a learner. Without explicit server configuration and
`FIRSTCERT_FORM_ENABLED=true`, no submit form is displayed.

See `.env.example` and `docs/FC005-FORM-DEPLOYMENT.md` for the correct
workspace/table, privacy requirements, deployment checks and evidence verification.
The Airtable table exists, but that alone is not a live public form or a validated purchase.

## Internal course studio — not an approved course

The owner-requested education prototype lives at `/course-preview` (8 draft modules, practical scenarios, 40 original practice questions with server-calculated non-credit demo grades and server-supplied post-grade explanations, locally stored lesson reviews a protected printable instructor manual, and a 12-case decision lab (24 guided choices)). **It is disabled by default** and returns 404 without the required server environment setup. See [studio and acceptance instructions](docs/COURSE-STUDIO.md).

Its 230 minutes are a proposed editorial allocation, not actual time served. A published Tennessee rule conflict still needs TABC clarification, and provider/instructor approval, secure learner records, assessed curriculum and official reporting must be verified before launch. No preview score is a course completion, TABC certificate or state permit. Real student enrollment/payments remain disabled.

## Learner account and durable records — design only

A future learner lifecycle contract and private Postgres storage **draft** are tracked in [design/LEARNER-CONTRACT.md](design/LEARNER-CONTRACT.md). Their code is not wired to pages or server endpoints; the SQL has **not** been applied. No Supabase database exists, and no student data is collected. All regulated enrollment and completion states remain blocked until provider/course authorization and implementation testing.

### Formative lesson checks

Each of the eight private draft lessons now includes **three original, self-correcting noncredit knowledge questions**. Reviewers must answer all three correctly before marking that lesson reviewed in their local preview; prior click-only preview progress does not automatically count. These are deliberately browser-visible teaching aids, not a secure examination or verified instruction/attendance. The protected instructor manual includes the prompts and reviewer answer key.

### Private-course HTTP verification

The project includes `npm run smoke:course` after `npm run build`. It launches a real production Next.js server twice on an ephemeral loopback port, first with the preview disabled and then with synthetic CI-only reviewer credentials. It verifies 404-by-default private routes, password/session gating, manual/decision-lab isolation, server-graded 40-question demonstration receipts, rejection of a third in-session attempt, and clearing demo attempts. It exercises **no official enrollment, payment, exams or TABC reporting** and writes no student data. GitHub CI runs it automatically.

### Runtime reviewer security tests

The production HTTP smoke test verifies real `Origin` matching against the HTTP `Host` header, including the login and practice grading routes. If deploying a private preview, optionally configure `FIRSTCERT_CANONICAL_ORIGIN` to the exact trusted HTTPS origin. The private preview must also be restricted and rate-limited at the host edge; an application password is not public-grade authentication.

### Facilitator workbook (noncredit)

The private lesson player and printable instructor manual now include **eight original guided demonstrations, 16 two-person restaurant role-play scripts, and 24 misconception/correction exercises**. Reviewer-only response drafts remain in component memory (not persisted or submitted). This is substantive editorial teaching material, not automatic additional qualifying minutes, authenticated instruction, or proof of state course approval.

### Curriculum evidence audit (private, noncredit)

The gated `/course-preview/audit` route computes a reproducible content inventory from the actual eight lessons, 24 formative checks, 40 practice questions, 16 role-plays and 12 decision-lab scenarios. A 14-topic editorial crosswalk links proposed topics to exact lesson section headings and associated bibliography links. Structural matches are not source validation or a complete official TABC requirements review. The report shows **eight release blockers**, all explicitly unresolved, and clearly distinguishes 230 **planned** agenda minutes from unverified instructional time.

Reviewers can annotate each topic in browser-local storage and export a JSON copy containing the audit and review notes. No records are transmitted, no real learner data is collected and no approval can be asserted by changing a status. Requires the existing private session; missing configuration and unapproved access fail closed.

### Facilitator pacing rehearsal (noncredit)

The session-gated `/course-preview/rehearsal` gives an instructor/editor a stopwatch for each of the **38 draft agenda segments** (230 planned minutes total). A reviewer can start/pause, record measured practice-run seconds, note what needs revision, see variance **only for completed segments**, and export a JSON observation. Results stay in browser localStorage until explicitly exported. In-progress unrecorded time does not survive refresh. This is an editorial timing exercise: **no verified learner instructional time, identity, qualified instructor presence, or TABC approval** is produced. The production HTTP smoke checks closed and unlocked rehearsal access.

### Practice navigation and review

The private 40-question noncredit practice demo includes a keyboard-usable jump menu to revisit any item and identify unanswered questions. **After the server confirms a practice grading receipt and delivers a remediation report**, the player presents the selected answer, preferred answer, explanation and a per-module breakdown. Reviewers can jump straight back to any module that needs work. The client summary cross-checks the server's confirmed number-correct count; it is not a separate official grade. No learner history or detailed answers are stored in a database.

### Fictional identification verification lab

The gated `/course-preview/id-lab` offers 12 original noncredit decision exercises covering exact 21st-birthday date arithmetic, document expiry, ordinary phone screenshots, portrait mismatches, suspected alteration, no ID, third-party service, impairment, and inter-server handoffs. All synthetic cards are conspicuously marked **FICTIONAL TRAINING SAMPLE — NOT ID**; no government document template, state seal, scanning/camera access, upload, student identity or official permit is produced. Reviewers receive explanatory feedback, and the protected printable manual includes all case prompts and the instructor key. Progress is limited to local device case-reviewed markers.

### Private reviewer session security

Reviewing `/course-preview` now uses **unique random-nonce, HMAC-signed eight-hour cookies**. The unlocked course page includes **Lock private preview**, which clears its review-session cookie and demo practice-attempt cookie. Existing browser-local notes and lesson progress are retained. Locking a browser does not revoke a copied stateless token or other independent sessions; rotating the server session secret invalidates all tokens.

The login handler also includes a **12-failures-per-five-minutes global budget per Node.js process**, returning HTTP 429 with `Retry-After`. This is only an extra safeguard for a single-instance reviewer preview: state resets on restart/serverless cold start, is not shared between servers, and a malicious visitor could temporarily block other reviewers. Before any Internet exposure, restrict the host with an independent **edge access-control layer and distributed rate limit**. This does **not** implement production learner authentication or approve regulated training.

### Executable learner database contract (no hosted project)

A separate CI job now starts temporary PostgreSQL 16 with **synthetic Auth users and three restricted roles**, executes the **unapplied** eight-table learner-schema draft, and verifies real SQL constraints, RLS, no client privileges/policies and blocked cross-role reads/inserts. This is stronger evidence than merely scanning SQL text. It does not provision Supabase, store customer records or authorize enrollment. The disposable harness is guarded to reject any database other than a loopback `firstcert_contract` target and requires `FIRSTCERT_ALLOW_DISPOSABLE_DB_CONTRACT=yes`; see [learner contract](design/LEARNER-CONTRACT.md) before use.

### Append-only learner evidence (unapplied SQL draft)

The future learner-schema draft now includes private PostgreSQL triggers that reject normal SQL **UPDATE, DELETE and TRUNCATE** operations against instruction evidence and audit events; legitimate new events can still be appended. The disposable PostgreSQL CI job tests actual mutation attempts, trigger presence and function privileges. This is **not** a legally immutable audit trail: a database owner or superuser can disable triggers and forge inserts. Production still needs separately approved infrastructure, dedicated limited database roles, verified actor identities, externally protected logs, and data-retention decisions. No hosted database or learner functionality is enabled. See [learner contract](design/LEARNER-CONTRACT.md).

### Restricted future learner-data reads (still disabled)

A second **unapplied** database design, `design/learner-read-access-draft.sql`, describes a no-login, least-privilege read-only role. It uses three row-level policies to select only a verified user's own account, enrollment and lesson-review fields, never official exam/reporting or audit records. The disposable PostgreSQL CI test simulates two fictional learners, verifies cross-user isolation, no-subject deny, withheld columns, and mutation denial. **No real authentication/route is connected:** the CI auth helper accepts synthetic database settings and is not safe as a production identity provider. A separately reviewed, JWT-verifying server and private infrastructure are required. See [learner contract](design/LEARNER-CONTRACT.md).

### Future signed learner identity verification (not connected)

A new offline **cryptographic** test contract in `lib/learner/verified-session.ts` uses pinned `jose` to verify synthetic JWT signatures, exact Supabase issuer/audience and signed identity/session claims, token expiry, `authenticated` role and explicit rejection of anonymous sign-ins. A trusted active-session callback is **mandatory**, and an absent, mismatched, revoked or unavailable session is denied. The production adapter/session database has **not** been configured: there is no learner login, course enrollment, public auth endpoint, provider approval or credential issuance. See [learner contract](design/LEARNER-CONTRACT.md).

### Synthetic verified-identity → read-only DB transaction gateway (not deployed)

The offline learner read gateway (`lib/learner/read-gateway.ts`) now links signature-verified, active learner sessions to a fixed SELECT-only transaction using `SET LOCAL ROLE` and a parameterized, transaction-scoped RLS identity. It releases connections after COMMIT; any failure triggers rollback and discards the connection. Unit tests cover signed tokens, separate subjects, query scope and failures. Disposable PostgreSQL CI exercises one reused connection across learner A, no subject, learner B, verifying no role/identity carryover. **There is no configured SQL pool, real session-liveness authority or learner route**. No enrollment or official training is enabled. See [learner contract](design/LEARNER-CONTRACT.md).

### Synthetic active-session authority (not deployed)

The offline `lib/learner/session-liveness.ts` adapter now checks a *signed learner session ID* against a **separate, narrowly restricted** PostgreSQL Auth session reader with a read-only transaction. Expired, removed or mismatched sessions and database failures are denied; failed pooled connections are discarded. `design/learner-session-access-draft.sql` remains unapplied. Both the disposable PostgreSQL tests and signed-token-to-learner mock integration tests exercise the end-to-end access decision. It still needs validation against real hosted Supabase Auth semantics and an approved nonproduction environment before any use with accounts or students. See [learner contract](design/LEARNER-CONTRACT.md).

### Real PostgreSQL driver integration in disposable CI

The CI database lane now exercises a **real `pg` driver and single-connection pools** against its temporary PostgreSQL container, signing fictitious learner JWTs and running the actual Auth-session checker plus the learner-data read gateway through disjoint backend logins and RLS policies. It verifies two-user isolation, concurrent reads, session deletion/expiry, role/claim reset, forged-token rejection and tainted-connection disposal after a forced failure. This is stronger than the previous mock pool tests but **still not hosted Supabase compatibility or public learner access**; see [learner contract](design/LEARNER-CONTRACT.md).

### Database security preflight — enforced in disposable CI

The learner database job now runs an **additional 16-check read-only security audit** of RLS, exact reader columns, denied browser/Auth grants, role switching and four evidence-protection triggers. Six temporary corruptions must each be detected and rolled back. The preflight always reports `productionReady: false` even when every check passes: this is **an offline contract check, not hosted readiness or regulatory approval**. Its executable scripts refuse anything except the exact throwaway CI PostgreSQL database; see [learner contract](design/LEARNER-CONTRACT.md).

### Regulatory evidence remains a release blocker (November 2026)

FirstCert has **not** received written TABC training-provider approval. The original October 21 public online-program inquiry has no reply located in the checked email thread as of November 16. The [regulatory gate register](config/regulatory-evidence.json) records seven unresolved decisions, including the apparent five-hour vs. three-and-one-half-hour regulatory language discrepancy. The new [release evaluator](lib/regulatory/release-readiness.mjs) never authorizes public training, enrollments, exams, payments, certificates, or roster submission, and CI blocks accidental introduction of public learner routes while regulatory gates remain closed. None of this constitutes agency approval; see [regulatory evidence log](docs/REGULATORY-GATES.md).

### Browser-safe private practice questions

The private course player now receives only a server-projected set of 40 question IDs, prompts and choices. Correct indices and answer explanations remain in server-only grading and reviewer manual code and are returned to the player **only following a confirmed noncredit grading submission**; read-only attempt-history responses do not expose answer keys. This is a prototype design improvement, **not** examination security or a TABC-qualifying assessment. The printable private instructor manual intentionally includes the answer key, and reviewer access remains subject to the disabled-by-default private gate.

### Practical competency review (noncredit)

The disabled-by-default private audit and instructor manual now include 14
observable skill rehearsal prompts with three coaching criteria each. The
reviewer audit connects these prompts to practice-question IDs. A targeted November
2026 revision replaced four weaker questions so that **all 14 topics now have at
least two proposed question links** while preserving the original 40-question
format and the 70% noncredit practice benchmark. All 40 questions have a proposed
competency association.
This is a teaching-quality checklist, **not** a validated assessment,
student performance record, qualifying instruction, or TABC approval.
See [studio details](docs/COURSE-STUDIO.md).

### Targeted course-source review — November 16, 2026

Revised draft lesson explanations and four existing practice items now cover alcohol's
brain effects, interactions with medicine, sober departure assistance, and unresolved
TABC online instructor/duration requirements. See the [source/claim review record](docs/SOURCE-REVIEW-2026-11-16.md)
for original NIAAA/CDC and Tennessee authority links and limitations. This is an
editorial check only; neither 14 linked topics nor passing the demo qualifies a learner.

### Private 40-question source ledger and editorial holds

The disabled-by-default `/course-preview/audit` now shows each of the 40
noncredit practice questions with source-specific notes and original TABC/NIAAA/CDC
references. A test-backed ledger rejects missing/stale question or source IDs.
**Four editorial exceptions stay visible**: allowable electronic ID forms (D04),
TABC's contradictory two-year/five-year permit-validity guidance (T02),
five-hour versus 3.5-hour training text (T04), and qualified instructor
presence under a proposed online format (S05). The T02 answer remains
two years for permits issued from January 2025, matching the dedicated
TABC permit page. No keys or explanations are emitted from the audit data.
No external approval or legal conclusion is implied.
See [40-question evidence audit](docs/PRACTICE-QUESTION-EVIDENCE.md).

### Practice distractor quality milestone (noncredit)

A focused editorial revision strengthened **15 of the 40 private practice questions**
without changing their identifiers, source traces, topic links, five-question-per-lesson
structure, two-attempt demo, or 70% benchmark. In the previously skewed bank, 25
correct responses were in position B and two were in D; after reordering the
correct responses are distributed **A 10 / B 10 / C 10 / D 10**. That reduces
one easy guessing pattern, but does not validate item accuracy, discrimination
or fairness. The private [curriculum audit](/course-preview/audit) documents the
15 item-editing decisions and explicitly marks all human item validation incomplete.
See [editorial notes](docs/PRACTICE-QUESTION-QUALITY.md).

### Full-bank private misconception feedback

Every one of the 40 draft noncredit practice questions now has a
choice-specific explanation for each of its three incorrect options
(**120 notes**). After the protected practice grader confirms a
submission, reviewers can see why their actual selection is
misleading alongside the underlying principle. No answer-key or
misconception explanations are delivered with unanswered quiz
questions or read-only attempt history. Tests enforce all 40 IDs and
120 wrong-choice mappings, confirmed response behavior, the unchanged
40-question, 70% demonstration and two-attempt cap. This is editorial
coaching material, **not** expert-approved instruction or a qualifying
Tennessee examination.

### Private course keyboard and focus accessibility

An internal accessibility pass now directs keyboard focus to newly selected
lesson headings, numbered practice questions, and the confirmed grading result.
The full course body is no longer an oversized live region; a short answered
count remains the practice status. Radio groups retain native semantics and
keyboard help, while visible heading focus and 44-pixel action/jump targets
improve narrow-screen use. This is **code-level remediation, not a completed
screen-reader/VoiceOver audit or WCAG certification**. Follow the independent
[accessibility test checklist](docs/COURSE-ACCESSIBILITY-REVIEW.md) before any
public course launch. All private-only, noncredit and TABC approval gates remain.

### Incomplete practice-question navigation

The reviewer-only noncredit player now provides a direct **first unanswered
question** shortcut at the end of an incomplete 40-item practice attempt, a
semantic question-jump navigation landmark, and a labeled result region after
confirmed grading. This complements the previously merged keyboard-focus
remediation; it is not a completed screen-reader audit.
