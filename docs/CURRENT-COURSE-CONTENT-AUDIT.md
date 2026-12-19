# Current Course Content Audit

**Reviewed:** 2026-12-18  
**Source inspected:** `lib/course/curriculum.ts` on `main`, eight draft lessons  
**Purpose:** Identify the minimum course-content work before producing the polished learner course. This is an editorial engineering audit, not legal advice, regulatory approval, or a qualification of instructional time.

## Result

The existing draft is a real foundation, not an empty shell. Its eight lessons already address most of the subject areas in Tennessee Rule 0100-08-.04(1)(c): alcohol/BAC and absorption, behavioral effects, drug interactions, intervention, nonconfrontational refusal and coworker communication, intoxicated and underage situations, Tennessee permit/provider information, and identification.

The main content work is **verification and completion**, not replacing all eight lessons. A private, printable learner workbook was added at `/course-preview/handout` after this audit began; it reuses the draft lesson text and now includes module-specific reflection prompts. It remains unreviewed editorial material, not an approved or validated learner product. Remaining work includes original media, clearer lesson sequencing, content review, interaction polish, and timing evidence. The 230-minute agenda is planned time only.

## Requirement-to-draft audit

| Rule topic or course need | Existing draft evidence | Audit result | Work needed |
|---|---|---|---|
| BAC and how alcohol affects the body | `bac`: BAC, dose/strength, metabolism, observable changes | Substantive draft coverage | Subject reviewer verifies accuracy; add clear visual explanation of BAC and absorption without implying a server can calculate impairment. |
| Absorption rates and factors affecting absorption | `bac`: food, delayed absorption, rapid consumption | Covered in draft | Review sourced claims and turn the passage into a learner demonstration or interaction. |
| Behavioral effects and decision/reaction changes | `bac` and `impairment`: judgment, reaction, attention, coordination, speech | Covered in draft | Review whether evidence supports the examples; use a scenario with feedback. |
| Drug/alcohol interactions | `impairment`: prescriptions, OTC products, sedatives, opioids, cannabis and emergency response | Covered in draft | Source-check each claim; retain the important boundary that servers observe and escalate, not diagnose or advise on medication. |
| Identification of possible problem drinkers | Draft discusses tolerance, observable impairment and repeated-risk situations, but does not clearly teach the required topic as a distinct, carefully bounded lesson | **Needs explicit review and likely revision** | Add an evidence-based section about recognizing concerning patterns while stating that service staff cannot diagnose a disorder or infer one from appearance, disability, or one interaction. Have a qualified reviewer approve language. |
| Situations calling for intervention | `monitoring`, `refusal`, `scenarios`: changes, rapid orders, age concerns, handoffs | Covered in draft | Convert to sequenced practice where the learner chooses when to slow/stop service and receives rationale. |
| Nonconfrontational handling and coworker support | `refusal` and `monitoring`: refusal language, manager escalation and handoff | Covered in draft | Expand with original branching dialogue and distinct safe responses; review for realistic service practice. |
| Responses to intoxicated or underage persons | `identification`, `monitoring`, `refusal`, `scenarios` | Covered in draft | Ensure final material includes an explicit refusal policy and separate age-verification decisions, then test with scenarios. |
| Current Tennessee law, rules, and Commission requirements | `tennessee`: RLPS, permit distinction, eligibility, timing, provider obligations, duration and exam caveats | Present but high risk of staleness/ambiguity | Recheck every Tennessee statement against current official sources at the point of finalization. Resolve permit-duration/source conflicts. Keep the training-duration discrepancy visible. |
| Appropriate identification, including driver's licenses, military IDs, passports and other ID cards | `identification`: full DOB, expiration, photo, alteration, digital images, manager escalation | Partial: checking method is present, document categories and lawful acceptance rules need explicit, source-verified teaching | Add a clear document-category overview and decision exercise. Do not state that every digital image or document variant is accepted; verify actual current TABC requirements. |
| Opening eligibility notice and refund option | Current outline mentions general eligibility in `tennessee`; it does not show the exact required opening notice and refund workflow as an opening learner experience | **Not demonstrated** | Create a pre-course disclosure/review step using the exact current official wording, with an explicit stop/refund policy for the eventual approved operating model. Keep it reviewer-only until approved. |
| Required instruction duration | Eight editorial allocations total 230 minutes; no learner-time or format evidence | **Not verified** | Build final content/media/activity plan, conduct timed reviewer pilots, revise, and report measured results. Do not label planned or reviewer rehearsal time as learner instructional time. |
| Learner materials and course polish | Instructor manual, activities, and a private printable learner workbook with two reflection prompts per module | Partially present | Obtain content and accessibility review; develop original media/storyboards; refine visual design, sequencing, mobile usability, captions/transcripts, and interaction based on reviewer evidence. The workbook is still a draft and does not establish learner comprehension or instructional time. |
| Course structure comparable to current online offerings | Existing 8 lessons plus formative checks and scenario lab; ServSafe publicly lists 5 broad modules, 4-hour online course and 50-question exam; TIPS publicly describes self-paced course/final exam | Good foundation, different structure is acceptable | Keep FirstCert's original 8-topic structure unless usability evidence favors consolidating. Benchmark interaction patterns and learner guidance, not proprietary lesson text. |

## Draft-specific corrections and holds

1. **Concerning drinking patterns:** Teach only observable, non-diagnostic patterns and safe workplace responses. Do not ask servers to label guests with alcohol use disorder or infer a diagnosis.
2. **Identification:** The current draft rightly avoids treating a phone photo as automatically acceptable, but it needs an authoritative, explicit list/decision framework before final publication.
3. **Tennessee claims:** Some course claims may become outdated. Validate the permit-duration and eligibility text against current official sources; an old FAQ conflict is already recorded in `docs/PRACTICE-QUESTION-EVIDENCE.md`.
4. **Duration:** The rule text includes a five-hour successful-completion definition in .02(7), while .04(1)(d)(1) and the TABC FAQ describe 3.5 hours. Benchmark providers' public 3.5–4 hour claims, but do not treat them as a FirstCert determination.
5. **Instructor and delivery model:** Per owner direction, defer trainer recruitment/certification and final instructor-operated course details until after the course content and core site exist. Preserve the rule as a release gate; do not represent this draft as approved or qualifying.
6. **Exam:** The current 40-question, 70% feature is practice only. It is not the final regulated assessment. Keep it noncredit; design the official exam only after content review and before the final application packet.

## Fastest low-rework execution order

1. **Finish factual content review** for existing draft and sources; add/revise only confirmed missing or unclear material.
2. **Complete learner-facing course materials**: review the private workbook and lesson text; produce original visual/media treatments, realistic practice, and disclosures.
3. **Prototype and polish the core learner course site** around that content: responsive module flow, save/resume, accessible interactions, study feedback, and a real-time/reviewer timing pilot with clearly labeled noncredit data.
4. **After owner review of course/site, resolve instructor and applicant details**, prepare provider/instructor materials and application packet.
5. Keep production learner accounts, enrollment, payment, qualifying exam, certificates and TABC submission disabled pending authorization.

## Evidence reviewed

- Tennessee Rule 0100-08-.04, [Certification of Training Program](https://www.law.cornell.edu/regulations/tennessee/Tenn-Comp-R-Regs-0100-08-.04) (secondary rules transcript checked against the project's linked official rules PDF and TABC FAQ).
- Tennessee Rule 0100-08-.02(7), [Definitions](https://state-rules.com/tennessee/tn-admin/0100-08-.02/), for the five-hour successful-completion text.
- TABC, [Server Training Programs](https://www.tn.gov/abc/alcohol-awareness/server-training-program.html) and [Server Permit FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html).
- NIAAA, [Understanding Alcohol Use Disorder](https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-alcohol-use-disorder), to guide non-diagnostic framing of the explicit problem-drinking topic.
- Existing FirstCert [course studio description](COURSE-STUDIO.md), [practice evidence audit](PRACTICE-QUESTION-EVIDENCE.md), and [online course benchmark/gap plan](ONLINE-COURSE-BENCHMARK-AND-GAP-PLAN.md).

## First content acceptance target

Before moving on from content revision, reviewers should be able to trace every .04(1)(c) subject to exact lesson/handout/media sections, a current source, a reviewed learner objective, and at least one original practice activity. The “possible problem drinkers” and accepted-ID details need explicit human source review. No time allocation counts as verified instruction until a real, permitted instructional experience is measured.
