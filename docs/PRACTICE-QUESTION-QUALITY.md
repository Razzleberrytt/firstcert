# FirstCert noncredit practice item-quality review — November 16, 2026

**Purpose:** Reduce obvious incorrect answer choices and answer-position bias in
the 40-item *private, noncredit* question bank. This is authoring work, **not**
qualified instructor review, psychometric validation, learner performance
evidence, or a TABC-accepted examination.

## Before and after

| Metric | Prior to this pass | Revised private draft |
| --- | ---: | ---: |
| Total practice items | 40 | 40 |
| Items revised in this pass | — | 15 |
| Correct answer in A | 4 | 10 |
| Correct answer in B | 25 | 10 |
| Correct answer in C | 9 | 10 |
| Correct answer in D | 2 | 10 |
| Items with first-party editorial evidence trace | 40 | 40 |
| Open source/regulatory interpretation holds | 4 | 4 |
| Validated examination questions | 0 documented | 0 documented |

**Important:** A balanced key is not evidence of learner comprehension. It
only removes a predictable answer-position pattern. The changed wrong choices
are human-authored but have not been independently tested to show they are
plausible, unambiguous, fair, or appropriately challenging.

## Edited item rationale

The reviewer audit contains the versioned, item-specific problem and revision
intent for each ID in `lib/course/practice-question-quality.ts`. The edited
question IDs are:

- Responsibility: **R01, R03, R04** — distinguish the commission, training
  provider, employer, and operational policy; avoid cartoonishly unrelated choices.
- Alcohol physiology: **B02, B03** — distinguish delayed absorption from
  elimination, food effects, and overly simple BAC predictions.
- Impairment: **I02, I03** — test observable behavior and medication interaction
  without medical stereotypes or simplistic true/false signals.
- Identification: **D03** — focus on acceptable documents and actual verification
  rather than irrelevant credit or beverage information.
- Monitoring: **M01, M02, M03, M04** — separate first-contact observation,
  drink-count limitations, coworker handoff, and early intervention choices.
- Refusal: **F01, F03** — practice professional language and personal safety
  without relying entirely on overtly abusive distractors.
- Integrated service: **S02** — test prompt factual communication between
  bartenders instead of obviously impossible alternatives.

## Test contract and safety constraints

`tests/practice-question-quality.test.mjs` and
`tests/editorial-audit.test.mjs` assert that the 40 unique question IDs and
source mappings persist, each module retains five items, source and regulatory
holds remain open, and the demo threshold is still 28 of 40 (70%). The quality
audit checks options for duplication or missing text, revision records for stale
IDs, and answer-position concentration. The private reviewer UI displays
**question prompts and editorial rationale**, not correct indices, answers,
or explanations.

The actual **assessment must still be reviewed by a Tennessee-qualified
subject-matter expert**. Review each correct answer against current primary
authority, judge whether *each* distractor is plausibly wrong for the right
reason, test wording on a variety of learners, audit language and accessibility,
and gather item-performance data only after genuine learner authorization and
privacy controls. No live student data is allowed in this prototype.

## Unresolved external authority

The existing [source register](PRACTICE-QUESTION-EVIDENCE.md) still flags:
D04 acceptable identification forms, T02 TABC FAQ conflict about permit
validity, and T04/S05 online supervision and instructional-duration
interpretation. Those cannot be cured through writing better quiz choices.

**Release:** No public or credit-bearing training, real enrolled learners,
qualifying examinations, certificates, payments, or TABC reporting are enabled.
