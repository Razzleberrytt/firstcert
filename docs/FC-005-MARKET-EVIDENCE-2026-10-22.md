# FC-005 — Tennessee server-training market evidence: first pass
**Research date:** 2026-10-22  
**Card:** [FC-005](https://github.com/Razzleberrytt/firstcert/issues/4)  
**Status:** PARTIAL RESEARCH ONLY — demand/channel NOT validated  
**Purpose:** Evidence-based decision on initial acquisition channel and whether the $34.99 offer warrants further investment.

## Executive decision: HOLD full-scale implementation; validate an employer-led pilot first
There is a genuine regulated market and several established paid competitors. There is **no evidence yet** that FirstCert can acquire a paying customer profitably. Do not label this a completed FC-005 or a channel go. Protect the engineering timeline and regulatory gate separately.

## 1. Verified market anchors
- The National Restaurant Association's **2026 Tennessee industry fact sheet** reports **14,390 restaurant locations** and **349,300 restaurant and foodservice jobs** (source notes 2025 underlying data). These figures are **NOT** counts of employers licensed for on-premise alcohol, potential permit applicants, or annual course buyers. [NRA fact sheet](https://restaurant.org/getmedia/9b5b1bda-c8dd-4823-bedb-65afc538a197/2026_state_fact_sheets_tn.pdf).
- Official TABC server information describes training and permit eligibility, and distinguishes course completion from a TABC-issued permit. Server permits **issued on or after January 1, 2025 are valid for two years**, rather than five under the prior issuance regime. [TABC Server Permit](https://www.tn.gov/abc/permitting/server.html), [Tennessee Code §57-3-708](https://law.justia.com/codes/tennessee/title-57/chapter-3/part-7/section-57-3-708/).
- Tennessee Chapter 0100-08-.04(1)(i) requires a training provider's successful-completion roster plus **$15 per individual**. [Tennessee training rule](https://regulations.justia.com/states/tennessee/title-0100/chapter-0100-08/section-0100-08-04/).
- Provider/program certification is a separate regulatory matter, currently pending direct written TABC answers. [TABC Server Training Programs](https://www.tn.gov/abc/alcohol-awareness/server-training-program.html).

## 2. Advertised competitive offers (observed Oct 22, 2026)
| Provider | Price visible | Comparable total verified? | Notes |
|---|---:|---|---|
| [Responsible Training](https://www.responsibletraining.com/products/Tennessee-Professional-Server-Permit.aspx) | $24.99 | **No**; site claims no additional fees, but checkout and state fee handling not independently verified | Markets fast completion, multiple exam retakes; group solutions are also advertised |
| [TN ABC Cards](https://tnabccards.com/) | $29.99 | **No**; checkout/roster fee handling not verified | Advertises 3.5-hour online program |
| [Server Permit Training](https://www.serverpermittraining.com/) | $49.95 | **No**; checkout/roster fee handling not verified | Advertises special arrangements for large groups |
| [CertReady](https://www.certready.org/courses/tn-alcohol) | $24.99 + $15 state training fee = **$39.99** | Advertised breakdown only; course says **coming soon** | Offers employer-oriented navigation; separately lists $20 TABC application fee |

**Pricing caveat:** all ads are self-reported, may change, and are not checkout receipts or official confirmation of certification status. The extra **$20 server permit application fee** is a separate cost paid by the applicant to TABC and should not be silently added to FirstCert provider revenue. [TABC FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html).

**Important public-advertising inconsistency:** TABC says the server-awareness program must be **at least 3.5 hours**, while one competitor advertises **1–2 hours**; record this discrepancy as a verification item, **not** an allegation of wrongdoing. [TABC FAQ](https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html), [Responsible Training page](https://www.responsibletraining.com/products/Tennessee-Professional-Server-Permit.aspx).

## 3. FirstCert baseline unit economics
Existing independently reviewed product-spec assumption:
- Consumer course price: **$34.99**.
- Contribution **after** $15 TABC roster fee, Stripe and per-student variable costs: **approximately $15.18**.
- **$15.18 is the maximum acquisition break-even ceiling** before any fixed expenses, refunds, unpaid operator effort, taxes and capital/development recovery. It is not a target CAC.
- For conservative pilot planning, use a **proposed** fully loaded CAC target of **<= $7.50/enrolled student**, leaving **>= $7.68** contribution before fixed operating costs. This target is a decision rule, not measured data.
- Any employer discounts require a *new* calculation of per-student contribution; do not reuse $15.18 at reduced price.

## 4. Paid search — sensitivity, not a measured Tennessee campaign
[LocaliQ 2026 US search advertising benchmarks](https://localiq.com/blog/search-advertising-benchmarks/) report a **$4.81 average education/instruction CPC** and **13.14% lead conversion rate**. These are broad industry averages, **not** actual Tennessee server-training bids and **not** payment conversions. Using that CPC and assuming (optimistically) every lead bought would suggest around **$36.61 per acquired customer** ($4.81 / 0.1314), more than double the $15.18 unit contribution.

| Click-to-paid-student conversion | Max CPC for $15.18 break-even CAC | Max CPC for $7.50 target CAC |
|---|---:|---:|
| 3% | $0.46 | $0.23 |
| 5% | $0.76 | $0.38 |
| 10% | $1.52 | $0.75 |
| 15% | $2.28 | $1.13 |

Formula: CAC = CPC / actual paid-student conversion. Lead cost cannot be treated as customer acquisition cost without verified paid completion. **Judgment: paid search is not the default initial channel** unless local keyword data and live post-approval cohort results prove markedly better economics.

## 5. Employer-led route — hypothesis, NOT proven demand
Why prioritize this test: one outreach may lead to multiple eligible students; group arrangements already exist among incumbents. Neither fact proves that FirstCert could win an employer or that the employer would pay $34.99.

**Effort-cost example, illustrative only:** 8 owner-hours to close 20 seats at a modeled $20/hour shadow value = $160 outreach cost / 20 = **$8 CAC per enrolled student**, leaving **$7.18 per seat** before fixed costs. If only 5 seats close for the same effort, CAC rises to **$32** and the channel fails at current economics. Do not confuse this hypothetical with observed transactions.

A [three-manager screening protocol](FC005-THREE-MANAGER-TEST.md) is prepared to catch buyer/price objections before spending effort on the full 15–20-prospect test. It is a plan, **not observed buying evidence**.\n\n**Smallest preapproval test:**
1. Identify 15–20 licensed/on-premise restaurant or bar prospects (verify fit). Track role and location but do not collect private staff information.
2. Ask who actually pays for server training, what they paid recently, how many new people need training over 90 days, provider used, whether transparent submission is a purchase decision, and what documentation is essential.
3. Seek **written, expressly nonbinding, post-approval pilot intent** stating plausible seats and acceptable **all-in training price**. This is stronger than a survey, but **still not paid demand**.
4. Do **not** collect tuition, preorders or real student enrollments, and do **not** describe FirstCert as TABC-approved.
5. Following required approvals, test a minimal manual fulfillment process and record genuine paid students, seats, channel labor, refunds, repeat purchases, and support burden.

**Proposed post-approval go threshold**, to revisit after first outreach: at least **2 independent employer purchasers**, **20 paid students total**, **fully loaded acquisition cost <= $7.50 per paid student**, confirmed contribution under the actual price/fee arrangement, and a credible near-term repeat-purchase path. A repeat order is stronger than a verbal expectation; no dashboard until an actual purchase requires it.

## 6. Other channels — status
- **Organic search:** competition is already visible. No validated traffic/keyword volume, ranking prospects, or visitor-to-paid conversions yet. Organic creation labor must be allocated to CAC or recovered via contribution per development hour.
- **Referrals:** no evidence yet of a functioning referral rate or reduced cost. Avoid paying unprofitable incentives.
- **Paid ads:** preliminary benchmark suggests risk. Do not use generic CPC as an asserted Tennessee bid.
- **Employers:** highest-priority low-software validation hypothesis; not yet validated.

## 7. Required measurements to finish FC-005
| Measure | Evidence required | Today |
|---|---|---|
| Eligible annual buyer pool | Number of on-premise server permits/course completions or defensible range from TABC/official data | UNKNOWN |
| Local search demand | Keyword Planner volume and price ranges for specific TN intent keywords | UNKNOWN |
| Employer seat volume | Dated direct-prospect records (aggregate/no sensitive staff details) | UNKNOWN |
| Actual willingness to pay | Post-approval purchases; preapproval written nonbinding intents tracked separately | NO FIRSTCERT PURCHASES |
| Real paid CAC | Money spent plus allocated outreach/marketing hours / paid students | UNKNOWN |
| Repeat volume | Documented employer reorder or renewal cohort | UNKNOWN |
| Profitability/development ROI | Net contribution after acquisition and incremental fixed expenses divided by implementation hours | UNKNOWN |

## 8. FC-005 deliverable state
- [x] Dated competitor price/source snapshot.
- [x] Relevant official market/regulatory economic anchors.
- [x] Paid-ad CAC break-even scenarios and proposed conservative margin target.
- [x] Employer validation experiment and provisional go/no-go criteria.
- [ ] Verified eligible annual buyer pool.
- [ ] Tennessee-specific search volume and CPC estimates.
- [ ] Employer buying evidence (nonbinding preapproval interest; actual purchases only after authorization).
- [ ] Actual channel CAC/repeat purchase evidence.
- [ ] Final supported go/no-go recommendation.

**Interim conclusion:** real industry / price pressure / paid ads look risky / employer acquisition worth testing. **Full FC-005: BLOCKED ON MEASURED CHANNEL EVIDENCE**, not done. Continue appropriate research and low-cost outreach validation without crossing the regulatory gate. Do not build a manager dashboard, checkout or official reporting interface on this hypothesis.
