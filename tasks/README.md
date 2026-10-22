# FirstCert completion cards

This task system is intentionally smaller than EvidenceMotion's. `backlog.csv` is the ordered ledger; GitHub Issues are the execution cards.

## Required fields
- `ID`, title, phase, state, estimated effort (hours), dependency, done-when criteria, proof.
- Actual elapsed effort and updated ETA recorded in the Issue comments during work.
- Valid states: `todo`, `ready`, `in_progress`, `blocked`, `done`. Blocked means an explicit external dependency, not 'working on it'.

## Operating rules
1. **One active implementation card only.** One verification focus, no mass PR backlog.
2. Begin with an acceptance test or observable proof (file, test, artifact, decision).
3. At 50% of estimated effort, post what changed, what's left, and revised ETA.
4. At 100%, finish, re-estimate, or split the card. At 2× the estimate, stop and document the root cause and the smallest corrective step.
5. If no measurable artifact appears in a 30-minute work session, mark risk and investigate—not 'still working' forever.
6. Complete → Validate → Merge → Continue. Mark done only after acceptance evidence and merge (if code).
7. Regulatory-gated cards cannot be promoted to active just to make progress charts look good.

## Progress reporting
`Completed n/N cards`, `active ID: stage / estimated remaining`, `blocked count + reason`, `next ready ID`. Only count completed cards when evidenced; do not inflate percentages. Total estimates are effort-hours, not wall-clock turnaround.

## Initial status
FC-001 is this repo bootstrap and should be counted done **only after merge and verification**. Follow-up cards begin with Phase 0/1; Phase 2+ are design backlog only until gates clear.
