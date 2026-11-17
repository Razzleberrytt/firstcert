# FirstCert practice-question evidence audit

**Editorial snapshot:** November 16, 2026  
**Scope:** All 40 questions in the disabled-by-default, private, noncredit practice bank.  
**System-of-record:** `lib/course/practice-evidence.ts`, cross-checked against `lib/course/practice-exam.ts`.  
**Reviewer UI:** `/course-preview/audit` (requires the private session).

## What the review means

The source ledger lists **one or more relevant underlying references for every
practice question**, a question-specific explanation of the expected connection,
and a type:

- **Official rule:** A Tennessee source specifically supports the underlying
  administrative fact (but the published rules can change).
- **Science:** An NIAAA/CDC source supports the relevant alcohol-health principle.
- **Applied scenario:** A recommended workplace decision *based on* rule/science,
  not a verbatim legal command, validated performance assessment, or universal
  requirement for every license and venue.
- **Preview workflow:** FirstCert-specific technical/evidence boundaries; the
  related official source does not certify FirstCert's implementation.

Each record is **editorial evidence mapping**, not a successful human legal review,
proof that every distractor is fair, approved instructor supervision, authorized
instructional time, a qualifying exam, or a student performance measure.
Automated tests detect missing, duplicate, and invalid source associations and
prevent the audit payload from returning answer indices or explanations.
Those checks do **not** verify the truth of source content over time.

## Items requiring explicit follow-up

| Question | Editorial hold | Next action |
| --- | --- | --- |
| **D04** | Venue identification policy | Confirm the actual, legally acceptable physical/electronic ID forms for the intended license category; the practice item intentionally refuses to treat a phone photograph as *automatically* valid |
| **T02** | Two conflicting TABC pages | [Dedicated permit page](https://www.tn.gov/abc/permitting/server.html) says permits issued since January 1, 2025 last **two years**. TABC's [general FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html) still includes **five years**. Preserve the question's effective-date wording and request authoritative reconciliation before public publication |
| **T04** | Training-duration discrepancy | [May 2024 Chapter 0100-08](https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf) includes five hours at .02(7) and 3.5 hours at .04(1)(d)(1). Obtain program-specific written direction |
| **S05** | Instructor presence and online delivery | Rule .04(1)(d)(3) says qualified instructors must be present. Clarify what actual online format TABC permits for FirstCert before making public claims |

These issues are deliberately **not** treated as test failures: hiding them would
make the audit misleading. They are visible editorial/release blockers. The
existing external-authority gates remain fail-closed.

## Confirmed supporting sources for the source catalog

- TABC's **dedicated server-permit page**, **server-training-program page**,
  **June 2026 age guidance**, **October 2026 minor-worker guidance**, and
  **May 2024 published rule**.
- NIAAA on **brain function**, **blood alcohol**, **medication interactions**,
  **metabolism**, and **alcohol overdose**.
- CDC (reviewed January 2026) on **impaired-driving prevention**, sober drivers,
  rideshare, and taxi options.

The available web rendition of the official rules PDF was inspected as text.
The PDF-page screenshot request failed with a 403, so graphical-page
inspection is **not complete**. An approved reviewer must verify the latest
official rule, the applicable identification rules, and the precise source
language before filing course materials. The general TABC FAQ is known to
contain a duration-of-permit statement inconsistent with the dedicated page.

## Engineering acceptance contract

1. Every question ID in `PRACTICE_QUESTIONS` has exactly one trace entry and
   no extra/stale entry remains after an edit.
2. Every trace points only to an explicitly cataloged HTTPS government source,
   and includes a sufficiently specific note.
3. Every hold remains visible; count of holds is reported, not erased to get CI green.
4. The gated reviewer audit displays a trace for all 40 questions, while the
   browser-facing ledger includes neither correct answer indices nor answer
   explanations.
5. No change to the 40-item bank, five items per module, the **70% private
   practice benchmark**, two-attempt demo or private preview availability.
6. No real learner, payment, credential, completion, TABC roster, public
   training, or production deployment is authorized by this review.

**Next editorial gate:** A Tennessee-authorized program/instructor reviewer
must verify the exact wording and key for every item, including distractor
quality and accessibility. Then reconcile the outstanding agency answers.
