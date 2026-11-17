# FirstCert internal course studio — build & test plan

**Draft version:** draft-2026-11-15  
**Code:** `app/course-preview/`, `app/api/course-preview/session/`, `lib/course/`  
**Regulatory status:** NOT approved; no state-recognized training, course enrollment, exam, certificate, payment, or reporting is enabled.

## Included in this build

- Eight original, source-linked instructor-draft learning modules with objectives, short explanations, applied scenarios and discussion prompts.\n- A reviewer-only [printable instructor manual](/course-preview/manual) with all course text, an original guided activity run-of-show for each section, source links and a non-credit answer key; use the browser print control to save a draft PDF.
- A **proposed** 230-minute lesson allocation (20 + 35 + 30 + 30 + 35 + 35 + 30 + 15). These allocations do **not** prove that the content constitutes 230 minutes of instruction, let alone a state-approved online training program.
- An original facilitator workbook for all eight modules: one guided demonstration, two detailed restaurant role-plays with response and reflection prompts, and three misconception/correction discussions **per lesson** (8 demonstrations, 16 role-plays, 24 corrections). The response box is kept in client memory only, never submitted or treated as attendance. Everything also prints in the instructor manual; the editorial activities do not automatically increase or validate instructional minutes.
- Three original, interactive formative teaching questions in each lesson (**24 total**, distinct from the 40-question practice bank). Reviewers can retry after seeing explanations and must answer all three correctly before marking a draft lesson reviewed. This progress is stored only locally, not verified instruction time or official credit. The protected printable instructor manual includes every question and the discussion key.
- An interactive [decision lab](/course-preview/lab) with 12 realistic fictional safety scenarios, 24 two-stage decision prompts, immediate explanatory feedback, and local-only review tracking. No official exam scoring.\n- Forty original, single-answer multiple-choice **practice questions**, five per module. The practice benchmark is 70% (28/40), with explanations and at most two simulated attempts per signed reviewer-session cookie until demo reset. The browser receives a key-free question projection; suggested answers are returned by the server only after a completed noncredit submission. This is still not a secure final exam, and the private manual exposes the complete reviewer key. The signed cookie prevents simple score edits but clearing cookies or signing in again can reset counts.
- Responsive, keyboard-usable lesson navigation, objective disclosures, printable draft sections and per-device progress in localStorage. Local progress is not verified attendance or student identity.
- **Disabled-by-default reviewer gate**: the route 404s unless explicitly configured. If enabled, it requires a private password and signed, httpOnly, sameSite Strict 8-hour session cookie. No production user accounts or learner data.
- A **server-side non-credit practice grader** under \`/course-preview/api/practice\` with signed, httpOnly, session-bound demo attempt cookies; results are calculated from the server's original question bank. No database, student account or identity evidence.\n- No payment, no official certification claims, no certificate printing, no TABC network integration.

## Private editorial coverage audit

The reviewer-only `/course-preview/audit` route generates an inspectable 14-topic section-level crosswalk to eight lessons, a per-lesson content inventory (word counts, source links, exercise counts, planning minutes) and an explicit list of eight unresolved legal/operational launch blockers. Topic references are structurally validated but no source has been certified as accurate solely by being present in the code. Reviewers may annotate each topic in browser-local storage and explicitly export a JSON worksheet; neither annotations nor a complete crosswalk grant authorization. Silence about a required rule does not imply compliance: the official requirements need independent full-rule comparison and written TABC review.

## Compliance source map

- Tennessee Chapter 0100-08: [official rules PDF](https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf)
  - .04(1)(c): BAC, absorption, behavioral effects, drug interactions, problem drinking, intervention, non-confrontational support, intoxicated/underage refusal, Tennessee law, identification
  - .04(1)(d): format, instructional time, materials, instructor supervision, beginning-of-course eligibility notice, examination
  - .04(1)(h)-(i): reviewable materials and reporting of successful trainees with $15 per person
  - .05(2): 70% pass; scheduling a second exam within 30 days; retraining when the second is not scheduled in time
- [TABC Server Training Programs](https://www.tn.gov/abc/alcohol-awareness/server-training-program.html): a public program requires Commission certification.
- [TABC Server Permit](https://www.tn.gov/abc/permitting/server.html): eligibility, RLPS/state permit distinction, two-year permit validity beginning Jan 1, 2025.
- [TABC FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html): state application and certificate/permit distinction.
- [NIAAA alcohol processing](https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much) and [alcohol overdose](https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose): biology, absorption, BAC, health emergencies.

## Compliance contradiction — MUST resolve before public instruction

The state published May 2024 Chapter 0100-08 text says in **.02(7)** that successful program completion means **five hours of classroom instruction**, but **.04(1)(d)(1)** prescribes a complete program with **at least three and one-half hours of instruction, excluding breaks**. The independent FirstCert Spec v2.0 earmarks 230 minutes, but **the official accepted online instructional length is unknown** pending explicit TABC guidance. Also clarify supervisory/instructor requirements in self-paced online delivery, presentation materials, permitted online examination/retake implementation, identity/progress evidence, refunds and state submission mechanics. Do not claim either published number is the final approval standard without the Commission's written interpretation.

## Local developer / reviewer setup

1. Have Node.js >= 22, npm and repository access. Install and verify: `npm ci`, `npm run check`.
2. Copy `.env.example` to `.env.local`, keep existing employer research intake disabled. Configure:
   - `FIRSTCERT_COURSE_PREVIEW_ENABLED=true`
   - `FIRSTCERT_COURSE_PREVIEW_PASSWORD`: unique passphrase of at least 12 characters (prefer randomly generated longer secret)
   - `FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET`: unique random secret at least 32 characters (prefer >= 32 random bytes)
3. Start `npm run dev` and visit `http://localhost:3000/course-preview`; unlock with the configured private password.
4. With flag set to false, route must return **404**; API must also return 404. Without all three variables valid, the preview fails closed. Do not add credentials to Git, screenshots, support tickets, or client-visible `NEXT_PUBLIC_` variables.
5. If deployed to a host, keep it **private**, with TLS and additional host-edge protection/rate limits against brute-force attempts. No secure hosting environment or public deployment was verified during this work.

## Test acceptance

- Eight unique IDs, all topics from .04(1)(c) mapped, `TOTAL_PLANNED_MINUTES === 230`, exactly 40 unique practice items, five per lesson.
- Scoring: 27/40 fails and 28/40 meets the **practice** benchmark; no state completion/certificate action.
- All eight lesson reviews require passing the three noncredit formative checks; these browser-local review markers and signed-cookie practice demonstration attempts restore after refresh in the same reviewer session. Resets clear local reviews and the practice cookie.
- Mobile layout, keyboard focus, accessible radio fieldset/legend, screen-reader progress, no browser console errors.\n- Decision-lab route is inaccessible without a valid preview session, 12 unique IDs and 24 graded case choices verified, no certificate or official results created.
- Password/flag/session tests; wrong or missing credentials yield no course content. Practice GET/POST/DELETE also require a valid preview session; POST and DELETE verify same-origin request. Verify expiration and server-secret change invalidates sessions.
- Site's existing employer form safeguards continue to pass `npm run check`.

## What remains before a legally operating course

**Regulatory:** written TABC guidance, approved provider and instructor credentials where required, reviewed/accepted actual curriculum and teaching materials, accepted instruction length and online teaching/supervision/assessment model, lawful class roster/fee workflow, privacy/records obligations.

**Content:** edit/review all legal statements with Tennessee subject expert, expand and professionally pilot the new original facilitator workbook and instructional media, verify accessibility and adequate instructional duration via real cohort testing, finalize instructor scripts and required printed materials; this initial draft is a scaffold, not a finished 230-minute class.

**Production software:** learner identity/authentication, accessibility accommodations, real course enrollment, server-enforced session and instructional time, event-backed progress/audit, secure exam item delivery and anti-cheating, state-compliant attempt controls, operator dashboard and reporting reconciliation, payment/refund controls, secure databases and retention, threat model, independent QA and hosting. None of these are simulated as if complete in this studio.

**Commercial:** evaluate the optional $34.99 proposal and launch readiness separately. No funds taken and no false sales counted.

## Reviewer change log

- 2026-11-15 — Initial 8-module, 40-question private educational preview prepared for CI; approval and field testing outstanding.

## Future learner platform staging

The isolated `lib/learner/lifecycle.ts` and `design/learner-storage-draft.sql` prepare documented business rules for an approved enrollment system; neither is connected to the preview or applied to Supabase. See [learner contract](../design/LEARNER-CONTRACT.md). Only the current private noncredit studio is runnable with manually supplied preview credentials. No actual student identity or verified instructional time is stored.

## Production HTTP regression test (automatic)

After `npm run build`, run `npm run smoke:course`. The smoke tester uses only localhost, randomly selected ports and synthetic secrets. It starts the built production server with the private preview disabled, then restarts with controlled test credentials. It verifies the live HTTP status codes and cookie behavior for course, instructor manual, decision lab, login and server-side quiz endpoints. It grades real 40-answer payloads, rejects invalid answers and cross-origin submissions, rejects a third simulated attempt in the same signed session, and tests reset. This is a functional HTTP test, not an accessibility, browser UI, penetration or official training certification audit.

## Reviewer write-endpoint CSRF/origin protection

Reviewer login and private grading POST/DELETE now compare the browser `Origin` with the routed request `Host` instead of relying on `NextRequest.nextUrl.origin`, which may be normalized to an internal hostname. Plain HTTP is accepted only for loopback development; external requests must use HTTPS. Optionally set `FIRSTCERT_CANONICAL_ORIGIN` to a trusted exact HTTPS origin (without trailing slash) for a private deployed host. This is not protection against brute-force guesses or an alternative to the required private edge gate, real user identity, secure deployment and audit controls.

## Facilitator rehearsal and duration validation

The `/course-preview/rehearsal` route is a session-gated reviewer stopwatch over the actual instructor agenda (38 segments; 230 planned minutes). A reviewer may start/pause, record a segment duration and short reflection, compare recorded time only to that segment's planned time, and export JSON. Records remain editable and browser-local; any unrecorded in-progress stopwatch time is lost on page reload. The eight-hour per-segment limit is an input sanity check, not a standard for course length. A pilot rehearsal is neither proof a real student received instruction nor proof the proposed 230 minutes satisfy 0100-08. It cannot produce graduation or roster evidence. Before launch, conduct regulator-approved duration and instruction-mode studies with real supervision, independent verification, accommodations and tamper-resistant evidence.

## Practice question navigation and formative remediation

The private 40-question demonstration provides a collapsible 1–40 navigation grid with an accessible answered/unanswered status so reviewers can jump directly to skipped questions. After successful server-side grading only, the answer review shows the selected option and preferred option, detailed explanations for missed questions, and an eight-module correct-count breakdown with direct links back to lesson content. The breakdown compares against the signed-session server receipt before displaying results. Detailed responses remain in browser memory and disappear on refresh; the separate signed practice attempt summary cookie stores only total/correct/percent, not an auditable exam record. This is formative teaching feedback, not a TABC exam or certifiable student attainment.

## Fictional ID verification and service-decision practice

The gated `/course-preview/id-lab` adds 12 original fictional case studies about checking birthdate versus the scenario's fixed date (November 15, 2026), examining apparent expiration, detecting mismatch/alteration concerns, handling screenshots and missing ID, avoiding third-party underage service, distinguishing age from impairment, and making a factual handoff. Every displayed sample is intentionally **not** an authentic state/government identification document and carries a conspicuous training-only warning. Cases teach *decision discipline*, not a complete legally acceptable Tennessee ID list or fake-document detection guarantee. Real document formats and digital credential rules require official and employer verification before use in approved instruction. The private manual includes the suggested response and explanations; all on-screen answers are visible and not an official qualifying exam or secure assessment. The private browser stores only reviewed case IDs, not names or uploads.

## Reviewer session protection and sign-out

Private preview sessions now have independent cryptographically random nonces (16 bytes) signed with the expiry by HMAC-SHA256, expire after eight hours, and use `HttpOnly`, `SameSite=Strict`, path-scoped cookies. The main unlocked private course page exposes **Lock private preview**, which sends a same-origin `DELETE /course-preview/api/session` request to clear both the preview session and the noncredit practice cookie. The control does **not** erase locally stored editorial notes, rehearsal records, ID scenario review flags or lesson review progress. Browser sign-out only deletes cookies: a captured stateless token is still valid until its eight-hour expiry or server-wide secret rotation, and other independent sessions continue.

Login rejects repeated failed passwords with a **12-failure, five-minute per-process limit** and `Retry-After`; after a successful login the local failure budget resets. The budget intentionally does not use spoofable `X-Forwarded-For` headers. It is **not** distributed, can reset on restart and creates a denial-of-service possibility if an attacker exhausts the shared budget. Even with this code, the private preview must **never be publicly exposed using only its course password**. Require verified hosting-edge authentication, properly configured distributed rate limits, HTTPS, secret management, review of access logs and tested incident response. The app is still not public learner authentication, verified time tracking or certified training.

## Browser-safe practice projection (private reviewer demo)

Only the private, session-gated server page reads the full `PRACTICE_QUESTIONS` bank. It passes question IDs, lesson IDs, prompts and answer choices to the browser, **not correct indices or explanations**. The private grading endpoint computes the result and creates a question-by-question explanation report in the same successful POST response. Ordinary GET attempt history returns grades only; the detailed report is not permanently retained. Tests reject a client import of the answer bank and verify real HTTP post-grading feedback.

This prevents incidental inclusion of the noncredit answer key in the question-player JavaScript bundle. It does not create protected, randomized, identity-verified or qualifying final examination security. The gated instructor manual still prints every answer for reviewer discussion. No real student, official progress, approved credit or TABC report is created.

## Observable-skill competency blueprint (internal, noncredit)

The reviewer-only [editorial audit](/course-preview/audit) now includes 14 manually
curated competency probes keyed to its existing lesson-topic crosswalk. Each probe
presents a fictional restaurant situation and **three observable coaching criteria**
to reveal weaknesses in the proposed instruction. The [instructor manual](/course-preview/manual)
prints the same 14 rehearsals for private editor review. The audit links these to
exact noncredit practice-question IDs, checks each reference against the real bank,
and displays weak or absent multiple-choice coverage.

Original baseline (PR #36): alcohol/brain effects had no linked item, and drug
interactions, online-instructor requirements, and safe departure each had one.
**Revision (November 16, 2026):** Four existing noncredit practice items (B04,
I05, F05, S05) were rewritten for more directly relevant decision scenarios.
All 14 skills now have at least two **proposed** question links, all 40 practice
questions remain mapped, and the 70% demonstration threshold is unchanged.
Counting links alone does **not** prove valid assessment, verified instructor
delivery, or regulatory sufficiency. The original weak-coverage findings are
historical rather than current.

No scoring, student records, or government reporting are performed by this
feature. A human editor must independently verify each lesson's statements
against the relevant current primary source; test accessibility, conduct teaching
rehearsals, and design additional original *noncredit* questions where gaps persist.
No rubric discharges the outstanding TABC provider, format, duration, and
instructor authorization requirements.

## Focused teaching and source correction (November 16, 2026)

The alcohol-brain lesson now makes explicit that apparently clear speech cannot
rule out problems with judgment or attention. The medication interaction lesson
covers harmful effects from some prescribed and over-the-counter drugs and
emphasizes observation instead of medical diagnosis. The refusal lesson teaches
practical sober-ride assistance without promises of safe driving. The Tennessee
law lesson makes instructor-presence and online-delivery uncertainty explicit,
including the unresolved rule-versus-FAQ instruction-duration differences.

The detailed [source-review register](SOURCE-REVIEW-2026-11-16.md) records exact
primary-authority URLs, claim limits, and remaining checks. Content review does
not replace an approved training curriculum, instructor review, learner identity
or course-delivery controls.

## Full private practice evidence inventory

The [40-question evidence register](PRACTICE-QUESTION-EVIDENCE.md) catalogs
primary TABC, NIAAA, and CDC references for every draft practice item.
The reviewer-only audit page exposes exact question/source notes without
projecting answer indices or explanations into the displayed evidence data.
Automated tests enforce all 40 IDs, no duplicates or dead source keys, and
four explicit editorial holds. Outstanding issues cannot be interpreted as
state approval or be silently converted into public statements. The dedicated
TABC permit page and its broader FAQ currently disagree about permit
validity; the specific 2025-effective-date answer follows the dedicated page.
The 40-question, five-per-module bank and noncredit 70% benchmark are unchanged.

## Distractor and answer-key distribution audit — 2026-11-16

Fifteen original multiple-choice items were revised to replace extreme or
irrelevant distractors with more credible incorrect options while retaining
the correct underlying teaching principle. The position distribution moved
from **A: 4 / B: 25 / C: 9 / D: 2** to **A: 10 / B: 10 / C: 10 / D: 10**.
A new `practiceQuestionQuality` check flags missing/duplicate options, stale
revision IDs and heavily concentrated key positions, and the protected editor
audit displays the rationale for each revision without answer keys or explanations.
This metric measures only structure and a superficial guessing cue; an
independent instructor/assessment reviewer must still check the answer, wrong
alternatives, readability, accessibility and workplace relevance of every item.
No external validation or TABC approval is asserted. The underlying 40-item
noncredit scoring behavior, 70% demo threshold and all four legal/operational
source holds remain unchanged.
See [question-quality record](PRACTICE-QUESTION-QUALITY.md).

## Targeted wrong-choice remediation (November 16, 2026)

The 15 questions revised in the preceding distractor-quality pass now each have
**three choice-specific misconception notes** (45 total), authored in
`lib/course/practice-distractor-feedback.ts`. The protected grading service
chooses the note that corresponds to the submitted *wrong* option, after
checking the 40-answer submission and confirming the private noncredit score.
The browser's after-grade review presents **Why that choice is misleading**
and the original **Underlying principle**. Correct responses never receive
wrong-choice notes; the other 25 questions retain their original generic
explanation pending future review. The new notes are not sent in the reviewer
page, unanswered quiz payload, or read-only attempt-history response.

The notes are original editorial teaching aids, not verified individualized
feedback, expert-reviewed exam content, legal determinations, verified
instructional attendance or a state-approved learner assessment. Automated
tests ensure each of the 15 revised item IDs has feedback for exactly its
three incorrect choices, no feedback for its correct choice, and source
material stays server-only before submission. The original 40-question bank,
70% noncredit score, and two-attempt private session limits are unchanged.

## Full-bank selected-wrong-choice remediation — November 16, 2026

The remaining 25 noncredit practice questions now each have three
choice-specific explanations (75 new notes), bringing the total to
**40/40 questions and 120/120 wrong options annotated**. The previously
completed 15 questions and their 45 notes are preserved. The selected
wrong-answer teaching note is picked only by the server-side review
builder after a valid private grading submission; no notes are sent
with a quiz before grading or through the GET attempt-history endpoint.
Correct answers do not receive wrong-choice guidance.

A full-bank regression test now checks every question ID, the exact
three incorrect option indexes per item, note content presence and
the server-selected feedback for each of the 120 possible wrong
choices. The production HTTP smoke also submits an all-incorrect
practice attempt and verifies that **all 40** wrong selections return
targeted notes. This checks authoring coverage and execution wiring,
not educational efficacy, legal accuracy, accessibility, or expert
validation. The course is still a disabled-by-default noncredit
prototype, and all TABC/regulatory blockers remain unresolved.

## Keyboard, focus and mobile review (November 16, 2026)

The course player now moves focus to each newly selected lesson/question heading,
then to the grading result after a server-confirmed noncredit submission.
This does not insert headings into ordinary Tab order or interrupt radio
selection. The previous full-content live region and full-result status region
were removed to avoid lengthy announcements; the answered count remains a
brief live status. Radio choices are fieldset/legend controls, question jumps
are buttons with active-step labels, and narrow-screen focus and target sizes
have been refined. Static regression tests check the code-level semantics;
real NVDA, VoiceOver, keyboard-only, 200%/400% zoom, and 320px viewport QA
remain incomplete. No WCAG conformance claim, public credit, or TABC approval.
See [accessibility review and manual verification matrix](COURSE-ACCESSIBILITY-REVIEW.md).

## Follow-up keyboard accessibility repairs — November 16, 2026

After the earlier keyboard-focus improvement was merged, this focused follow-up
adds a **Skip to course content** link that becomes visible on keyboard focus
and targets the private lesson panel. A three-question lesson check now focuses
its concise review result after grading and returns focus to the first radio
option when a reviewer selects **Try again**; no learner activity or scoring
state is changed. At narrow widths, action buttons stack without minimum-width
overflow. Respecting `prefers-reduced-motion` now disables the document's
existing smooth scrolling itself, not just the target heading's property.

The Next.js private HTTP smoke asserts the skip link/target exists only in
authorized course output; static and focus-state regression tests cover the
lesson-check behavior. This is **not a claim of WCAG compliance**:
real keyboard-only, VoiceOver/NVDA, high-zoom and mobile-device verification
remain to be performed. All TABC/provider gates stay blocked.
