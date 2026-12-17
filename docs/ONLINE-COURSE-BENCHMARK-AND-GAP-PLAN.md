# Tennessee Online Course Benchmark and FirstCert Gap Plan

**Status:** planning and editorial guidance only — not TABC approval, legal advice, or authorization to enroll learners.
**Reviewed:** 2026-12-16
**Scope:** Tennessee on-premise server training; use public descriptions of existing providers as product-pattern evidence, not proof of FirstCert eligibility.

## Executive decision

Build FirstCert as a polished, self-paced online course with a provider/instructor operating model behind it. Existing providers publicly describe self-paced Tennessee courses, so a synchronous classroom-only product is not the only market pattern. FirstCert must still submit its own curriculum, materials, instructors, and operating model for Commission review; another provider's approval does not transfer.

The current private course studio is a meaningful prototype, not a launchable course. Prioritize completing the actual teaching content and learner experience, then the instructor/admin and reporting operations, then assemble the RLPS application around those real materials. Keep public enrollment, payments, qualifying assessment, certificates, and TABC reporting disabled until FirstCert's authorization and implementation are deliberately reviewed.

## Evidence and benchmark

Provider pages are marketing/product sources and can change. The requirements column below is drawn from Tennessee Rule 0100-08-.04 and related state guidance; current official interpretation and application form control.

| Reference | Publicly described Tennessee online pattern | Useful product benchmark | Limits |
|---|---|---|---|
| ServSafe Alcohol Online Course and Exam — Tennessee | $45; listed as 4 hours; 50-question online exam; two attempts; 75% passing score; no proctor required; five learning-module topics | Clear topic modules, substantial timed experience, separate exam, constrained attempts, course-specific Tennessee supplement | Its curriculum, approval, trainer and reporting arrangements do not transfer to FirstCert. |
| TIPS Tennessee On-Premise | Self-paced training and final exam; provider advertises two exam chances and 3.5-hour minimum | Self-paced progression, scenario practice, clear distinction between course completion and the TABC permit | Provider claims do not determine FirstCert's approved format or satisfy its own application. |
| TN ABC Cards | Advertises a mobile-friendly video course, progress that can be resumed, a 3.5-hour course, 70% pass score, and a price currently shown as $29.99 | Simple purchase-to-course-to-test journey and mobile usability | Provider claims are not independently verified here; not a technical or regulatory specification. |

### Sources checked

- TABC, [Server Training Programs](https://www.tn.gov/abc/alcohol-awareness/server-training-program.html): public programs may be for-profit; training programs apply through RLPS; program certification is annual.
- TABC, [Server Permit FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html): a certified program is required; FAQ states at least 3.5 hours and distinguishes the course certificate from a state-issued server permit.
- Tennessee Rule 0100-08-.04, [Certification of Training Program](https://www.law.cornell.edu/regulations/tennessee/Tenn-Comp-R-Regs-0100-08-.04): application disclosures, required subject areas, instructor supervision, materials, exam, certificate, trainer questionnaire, successful-trainee reporting, fees.
- Tennessee Rule 0100-08-.02(7), [Definitions](https://state-rules.com/tennessee/tn-admin/0100-08-.02/): published text describes successful completion as five hours; this conflicts with .04's 3.5-hour minimum and the FAQ.
- ServSafe, [Tennessee online product details](https://www.servsafe.com/access/SS/Catalog/ProductDetail/SSA3TNO), and [Tennessee rollout guide](https://www.servsafe.com/Downloads/PDFs/ssa-guides/Tennessee.aspx).
- TIPS, [Tennessee online course page](https://www.gettips.com/online/abc-alcohol-license-tn).
- TN ABC Cards, [course home page](https://tnabccards.com/) and [FAQs](https://tnabccards.com/faqs/).

## Rule-to-product checklist

The following rule obligations should shape the draft and application. They are not automatically satisfied by adding a UI feature.

| Requirement in rule / official process | FirstCert status in repository | Gap to close in course/site |
|---|---|---|
| Applicant/entity identity, address, responsible training people, curriculum source; entity formation documents and officer list where applicable | Not evidenced as a complete application packet in current repo review | Gather exact entity details/documents; identify accountable program lead and instructors; document original curriculum sources and ownership. |
| Full curriculum description covering BAC, absorption, behavioral effects, drug interactions, problem drinking, intervention, nonconfrontational handling/team support, intoxicated/underage refusals, current Tennessee alcohol laws/rules, and acceptable identification | Eight original draft modules; 14-topic structural crosswalk and bibliography; source validation remains incomplete | Conduct expert editorial review against each current rule clause; document learning objectives, exact lesson sections, citations, instructor notes and learner materials; resolve visible exceptions. |
| Instruction duration and delivery format | 230 minutes are explicitly planned only; rehearsal tool measures reviewer/editor practice segments, not learner instructional time | Build an evidence-based timing plan from actual media, activities and assessment; pilot representative sessions and capture measured learner experience. Do not assume 230 min is sufficient: published texts conflict (5h vs 3.5h). |
| Qualified, trained instructor present during all training sessions; trainer questionnaire/Commission approval before instruction | Instructor manual and facilitation draft exist; no certified FirstCert trainer evidenced | Identify trainer candidate(s), prepare application/questionnaire materials and defined support/supervision model. Existing online-provider examples show self-paced patterns, but do not establish what FirstCert must demonstrate. |
| Printed training materials and Tennessee-specific required opening eligibility notice/refund process | Printable draft manual exists; current course material is not validated as final; policy not demonstrated | Create final learner handout/manual; add the exact approved notice and operational refund handling before fees or enrollment. Confirm final language against current rules. |
| Comprehension exam after instruction; at least 70% pass; second-exam timing and retraining implications | 40-question private practice demo, noncredit, two-attempt cap, 70% demo benchmark | Separate practice from secure final assessment. Build reviewed question bank, server-side grading, allowed attempt/retest rules and auditable results only after policy is settled. ServSafe's 50 questions/75%/two attempts is a comparator, not a requirement. |
| Completion certificate must include learner name, provider name, successful-completion date | No real certificate issuance; explicitly prohibited in preview | Design certificate template and issuance ledger for post-approval use; keep generation disabled beforehand. Never label it a TABC permit. |
| Give Commission access to program and materials; submit all materials, including video/audio | Draft content and manual are in repository; no final submitted package | Produce an indexed, versioned application evidence bundle: curriculum, all learner/instructor materials, media inventory, exam description, instructor details and access/demo instructions. |
| Report successful trainees and remit $15 per person | No live reporting or payment reconciliation | Verify permitted RLPS workflow and deadlines from current official materials; design secure export/submission, fee reconciliation, correction/retry trail, and audit evidence. Keep disabled until authorized. |
| Application fees and annual renewal | Public-program rule lists $700 program fee; instructor certification $150; program/instructor certifications are annual | Confirm current fee and exact RLPS fields before submission; budget fees and renewal owner. Fee amounts are regulatory references and should be rechecked at filing. |
| Learner journey and operational core site | Existing site is prelaunch; course preview is reviewer-only and no learner database/account exists | Deliver responsive public information and a private approval-pending learner-course implementation with durable identity, progress/time evidence, accommodations, secure exam, support and admin review. Do not accept real learners before authorization. |
| Security, privacy and records | Extensive offline learner SQL/security contract tests; no hosted database or production auth/session authority | Choose approved hosting/auth/database, implement and threat-review real flows, set privacy notice, retention, access, backup, incident and deletion procedures; test production-like operation with synthetic users. |

## FirstCert's existing foundation

Verified by the repository README and course studio documentation:

- Eight draft lessons and a proposed 230-minute agenda.
- Eight guided demonstrations, 16 role-play scripts, 24 misconception exercises and a 12-case decision lab.
- 24 formative lesson questions and 40 noncredit practice questions, with reviewer-only manual and source/evidence audits.
- Private preview access fails closed by default.
- Draft learner-data contracts and disposable PostgreSQL security checks exist, but there is no deployed learner service, database or production authentication.
- No live enrollment, real learner data, official final exam, certificate, payment or state reporting.

Do not restart these foundations. Extend the existing course studio and learner contract after the content gap review.

## Delivery sequence

Keep one active build card at a time, following the repo's Complete → Validate → Merge → Continue rule.

1. **Benchmark and audit content.** Reconcile the eight lessons against every current rule element; correct omissions and weak/unsupported claims; label unresolved legal statements; produce a reviewable curriculum/materials packet.
2. **Make the course instructional, not merely a reviewer prototype.** Produce original final-quality lesson text/media/storyboards, printable learner materials, practice activities, question blueprint and Tennessee-specific policy notice. Run an observed timing/usability pilot with consenting reviewers; collect no student records and claim no official instructional time.
3. **Finish the course player prototype.** Using synthetic accounts only, implement resumable module progression, server-side instructional evidence, accessible/mobile learner flow, a production-designed exam service and certificate preview in a non-issuable state. Add admin/instructor course and evidence review.
4. **Build provider operations in a disabled integration boundary.** Implement a simulated/sandbox reporting and $15 reconciliation adapter using fabricated records; write retry, correction, audit and access-control behavior. No TABC submissions, fees, or certificates until approved.
5. **Assemble the actual RLPS application packet.** Include applicant/entity evidence, proposed instructor(s), complete curriculum/source list, all course/printed/media materials, course/exam/format description, reporting plan and the required fees. Use the live RLPS application fields as the final checklist; do not infer them from a tutorial for server permits.
6. **Submit for review, address deficiencies, then controlled activation.** An application submission is not approval. Keep capabilities fail-closed until approval evidence is reviewed, any TABC conditions are implemented, and privacy/security/release review is complete.

## Acceptance evidence before calling the course/application package ready

- Every .04 curriculum topic has an exact lesson/material pointer, credible source, editorial reviewer and resolved/explicitly flagged claim.
- Final learner manual and all media are included in an indexed, versioned bundle.
- Measured timing evidence exists for the actual activities/media; unresolved 5h/3.5h issue is stated honestly in package and not hidden by a timer.
- Learner path, pauses/resume, accessibility, identity, support and instructor/oversight approach are specified and demonstrated with synthetic users.
- Exam blueprint, security approach, passing/retake handling, certificate fields and reporting/fee workflow map to written rule clauses.
- Entity and instructor documents are ready; RLPS application fields and fee amounts are checked against the live application.
- The packet contains no claim of FirstCert approval; no public learner/payment/certificate/reporting capability is enabled before authorization.

## Effort estimate: re-estimate instead of reusing the old 41-hour total

The backlog's 41 hours estimates selected implementation cards under assumptions that regulatory requirements were already resolved. It does not include full instructional development, media production, subject-matter review, measured course pilot, and a proper application evidence bundle. It is therefore not a dependable total for the owner-requested course-first path.

Use this initial planning range for the **work under FirstCert's control before submitting**; this is a planning estimate, not a commitment:

| Workstream | Planning range |
|---|---:|
| Existing-content gap audit and final curriculum/materials editing | 12–24 hours |
| Original media/storyboard and learner workbook production | 20–40 hours |
| Instructional timing/usability pilot and revision | 8–16 hours |
| Core learner course flow (identity, progress, access, admin review; synthetic/test mode) | 24–40 hours |
| Assessment and certificate workflow in disabled/non-issuable mode | 12–24 hours |
| Provider reporting/fee adapter in sandbox and operational evidence | 12–20 hours |
| Application packet, entity/instructor evidence coordination and RLPS field check | 6–12 hours |
| Integrated security/accessibility/release verification and revisions | 16–28 hours |
| **Indicative total** | **110–204 hours** |

The ranges overlap at dependencies and should be refined after the first content audit. External legal/subject expert review, media contractors, state review/approval time, requested revisions, and any RLPS-specific surprises are excluded. Do not build payment processing now; add it only when the approval path and economics justify it. The provider certificate application has a published $700 fee and trainer certification a published $150 fee, but verify these against current RLPS requirements before paying.

## Key decision

Use established self-paced courses to benchmark learner experience and operations, but keep FirstCert's curriculum original. The practical next card is the content audit and course-material completion, not another inquiry email and not payment/launch engineering.
