# Regulatory gate register

## Source-of-truth policy
The independently checked Tennessee Same-Day Server Training **Spec v2.0** is the existing governing product/regulatory baseline. Do not re-derive requirements from speculation or change it without documented review.

## Current known facts (2026-10-22)
- The **18-question TABC technical/routing inquiry** was sent on **2026-10-21** to **TABC_RLPS.Technical@tn.gov** with subject **New public online server training program - certification questions and routing request**.
- Written response is outstanding. Do not send a duplicate inquiry.
- It is **not** established that FirstCert is an approved provider or that this platform can issue or represent an official permit.
- The plan includes a single **$34.99** individual price; regulatory conditions may change the business case.

## Gate table

| Gate | Decision evidence | Current state | Permitted work |
|---|---|---|---|
| G0 Regulatory feasibility | Written TABC reply and verified interpretation of Spec v2.0 | BLOCKED — reply pending | Questions tracking, research, stakeholder review |
| G1 Demand validation | Evidence of customer need, competitor mapping, unit economics | OPEN | Surveys, public info and validation plans; no paid enrollments |
| G2 Provider/course authorization | All legally required provider/course approvals documented | NOT STARTED | Design notes only |
| G3 Reporting and certification | Verified reporting channel, timing, audit and learner documentation | NOT STARTED | Interface sketches only |
| G4 Payments & launch | G0–G3 cleared, security/privacy/operational validation | NOT STARTED | Nothing live |

## Draft course editorial work (2026-11-15)

Following an explicit owner request, FirstCert has started a **private, opt-in course-review studio** with non-credit draft lessons and practice questions. The exception permits engineering/editorial prototypes only; it does **not** clear G0, G2, G3, or G4, and confers no state training credits.

**New hard discrepancy:** Tennessee's May 2024 published Chapter 0100-08, .02(7), defines successful completion using **five hours of classroom instruction**, but .04(1)(d)(1) states **at least three-and-one-half hours**. The 230 minutes in previously verified Spec v2.0 is only a proposed planning allocation pending written interpretation for online programs. Source: https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf . Escalate duration, online instructor supervision, acceptable evidence, exam timing and reporting mechanics before any approved launch claim. See [COURSE-STUDIO.md](COURSE-STUDIO.md).

## Change-control rule
For each written clarification: record date, authority, exact claim, impact to scope, whether counsel/regulatory follow-up is needed, and associated completion card. If uncertain, fail closed and do not launch the affected workflow.

## Claims prohibited before approval
'TABC approved', 'official permit in minutes', 'instant state certification', 'guaranteed completion same day', or any equivalent unverified promise.

## Evidence review — November 16, 2026

- The original eighteen-question technical/routing inquiry sent to `TABC_RLPS.technical@tn.gov` on **October 21, 2026** was found in sent mail. A search of the original Gmail thread and other relevant agency correspondence on **November 16** located **no written provider-program response or approval**. This is an inbox review, not proof that the agency has or has not processed the inquiry.
- Other October 22–27 TABC messages concern the founder's **personal server permit**. Those individual-permit messages are **not training-provider certification**.
- The TABC [Server Training Programs page](https://www.tn.gov/abc/alcohol-awareness/server-training-program.html) describes **public training programs** and says training-program applications are made through **RLPS**. An existing approved-online-provider market does not establish approval of FirstCert's asynchronous curriculum.
- The published [May 2024 Chapter 0100-08](https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf), § .02(7), defines successful completion with **five hours of classroom instruction**, while § .04(1)(d)(1) requires **at least three-and-one-half hours of instruction** for complete training programs. TABC's [server permit FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html) describes a **three-and-one-half-hour** training minimum. **No FirstCert-specific written interpretation has been received**. The proposed 230 editorial minutes are *not* verified as a legally sufficient duration; no number should be treated as approved until the discrepancy is resolved in writing.
- The original inquiry also seeks guidance on prerecorded asynchronous delivery, qualified instructor presence, online identity controls, instructional time evidence, examination rules, roster acceptance, fee reconciliation, retention and advertising. None of these is treated as cleared by website descriptions of other certified programs.
- A concise **unsent follow-up draft** was prepared in the original Gmail thread on November 16, requesting correct staff routing and clarification of the three highest-impact decisions. It was **not sent**. No duplicate inquiry was sent.

### Machine-checked release register

`config/regulatory-evidence.json` is the current *tracking record*, not evidence of approval. `lib/regulatory/release-readiness.mjs` rejects incomplete/ambiguous gates and never returns permission to offer public enrollment, state-credit training, tuition, qualifying exams, certificates, or roster submission. Even fabricated all-verified input remains `MANUAL_AUTHORITY_REVIEW_REQUIRED` with every capability disabled.

The CI job runs `scripts/check-regulatory-release.mjs`. It must see the currently **BLOCKED** gate set, all capabilities disabled, and no newly added public learner/checkout/certification route. This is a defense-in-depth software guard and not a substitute for deployment perimeter controls or independent regulatory review. To change it responsibly: preserve the agency's **actual written response**, identify who authorized what, verify the document's scope/expiry and any changes to Tennessee law, obtain legal/product/privacy review, and then explicitly review the release gating implementation. **Do not change JSON fields alone to turn FirstCert on.**

**Immediate human action:** Review and, if appropriate, send the saved TABC routing follow-up draft. The program application and privately hosted Supabase integration remain separate, owner-controlled next steps.
