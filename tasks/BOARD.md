# FirstCert completion-card board
Baseline: 2026-10-22. Estimates are engineering effort, not promises of elapsed delivery time. All cards start at 0% unless verifiable merged evidence is recorded. FirstCert has a 30-day target but no guarantee of regulatory approval.

## Card stage → percent
NOT_STARTED 0% | IN_PROGRESS 25% | IMPLEMENTED 50% | VALIDATED 75% | MERGED 100%.
BLOCKED is an orthogonal flag; retain last verified percentage and show blocker. A merged change is not proof of regulatory approval.

## Ordered backlog
| ID | Deliverable | Estimate (h) | Dependency | Workstream |
|---|---|---:|---|---|
| FC-001 | Scaffold, baseline docs and initial CI | 4 | None | Foundation |
| FC-002 | Reproducible dependency lockfile + security review | 2 | FC-001 | Foundation |
| FC-003 | Accessible navigation + responsive design tokens | 4 | FC-001 | UI |
| FC-004 | Landing copy, statuses, approved disclaimers | 3 | FC-003 | UI |
| FC-005 | Public FAQ, privacy and contact page drafts | 4 | FC-004 | UI |
| FC-006 | Site analytics/privacy approach and consent plan | 3 | FC-005 | Operations |
| FC-007 | Demo learner journey and page routing | 5 | FC-003 | Learner |
| FC-008 | Sample module outline, non-official content shell | 4 | FC-007 | Learner |
| FC-009 | Mock local progress state with recovery tests | 5 | FC-008 | Learner |
| FC-010 | Practice-only quiz UI and validation tests | 5 | FC-009 | Learner |
| FC-011 | Accessibility and small-screen QA | 4 | FC-010 | Verification |
| FC-012 | Data model and state transitions reviewed | 4 | FC-007 | Architecture |
| FC-013 | Identity and privacy threat model | 4 | FC-012 | Security |
| FC-014 | Mock administration workflow and audits | 5 | FC-012 | Admin |
| FC-015 | Synthetic reporting reconciliation demo | 4 | FC-014 | Admin |
| FC-016 | End-to-end browser tests for demo | 4 | FC-010 | Verification |
| FC-017 | Backup, incident response, release-runbook draft | 4 | FC-013 | Operations |
| FC-018 | TABC response matrix and design impact review | 5 | WRITTEN TABC RESPONSE | Regulatory |
| FC-019 | Compliance decision and explicit go/no-go | 3 | FC-018 | Regulatory |
| FC-020 | Production-enrollment/assessment/reporting implementation proposal | 4 | FC-019 approval | Future / gated |

Total estimated effort: 80 hours. This is a draft workload; estimates must be corrected from actual work. FC-018 to FC-020 may remain blocked indefinitely by external decisions.

## Daily status line
Date/time | Active card | Stage/verified % | Estimated h | Spent h | Remaining h | Last actual change | Blocker | Next action | PR / merge proof.

## Definition of done
1. Deliverable is complete and specific acceptance criteria met.
2. Relevant tests, typecheck, build and safety review pass.
3. Required review comments are resolved.
4. Change merged to default branch and merge SHA recorded.
5. Regression or follow-up risks are captured, not hidden.

## Anti-stall
At 2x estimate, record problem, attempted fixes, options and revised estimate; escalate decision without silently spinning. No progress for 24 hours: status report and explicit next action, not a fake percentage bump.

