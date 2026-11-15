# Conditional 30-day plan — starts 2026-10-22

**Target:** November 20, 2026, for a *launch-ready* implementation **only if** external written approvals arrive in time. A public, paid accredited launch is NOT guaranteed within 30 days.

| Window | Milestone | Concrete exit evidence |
|---|---|---|
| Days 1–3 (Oct 22–24) | Repo scaffold, card tracking, spec cross-reference | Bootstrap merged; actionable cards and docs exist |
| Days 4–7 (Oct 25–28) | Demand validation + regulatory decision register | Demand hypotheses, channels and measurable criteria logged |
| Week 2 (Oct 29–Nov 4) | Prototype feasibility and security plan | Demo-only information design and documented decision gate |
| Week 3 (Nov 5–11) | APPROVAL-CONDITIONAL app construction | Only approved scope implemented; traceable tests |
| Week 4 (Nov 12–20) | Verify and ship *if authorized* | Technical + security + approved regulatory proof; otherwise publish readiness report, not a live course |

## Time budget and critical path
Use `tasks/backlog.csv` estimates as planning estimates, not promises. Dependency order is **written TABC guidance → compliant specification decisions → regulated implementation → reporting verification → release**.

While G0 is blocked, there is still useful work: validate demand, create user journeys, evaluate legal terms, document architecture, establish CI, and define acceptance tests. By owner direction November 15, private draft course **content** and non-credit practice may be engineered under the [COURSE-STUDIO.md](COURSE-STUDIO.md) gate. Do **not** fake certification, credit-bearing exams, official records, money flows, or government integration to simulate progress.

## Weekly reporting
Show cards completed vs total, estimated hours remaining by unblocked phase, oldest blocked item, its precise dependency, and next single actionable card. Don't report 0/5 when meaningful card progress exists.

## Throughput rule
One active build card at a time, one review/verification focus. Complete → Validate → Merge → Continue. At 50% of an estimate record concrete artifacts. At 100% re-estimate or split. At 2× estimate, stop and file an explicit blocker/repair plan; never let a card sit indefinitely.
