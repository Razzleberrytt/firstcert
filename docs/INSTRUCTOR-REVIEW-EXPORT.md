# Independent instructor review export

Private NONCREDIT draft only. No approval or expert acceptance has been established.

From the repository root after `npm ci`, run:

```sh
node scripts/export-instructor-review.mjs > instructor-review.private.json
```

Store the output outside public or shared locations; do not commit completed reviewer records. It contains all 40 draft questions, 12 source references, four existing editorial holds and blank review fields. It deliberately excludes answer-key fields and editorial explanations so the reviewer can choose independently. The options themselves necessarily include the intended answers. The generator checks source coverage and fails on missing or duplicate identifiers.

A qualified reviewer should record their qualifications, review date, independent answer choice, source checks, accuracy, clarity, fairness, practical relevance, distractor quality, disposition and revision requests. Use `accept`, `revise` or `hold` for disposition; the generated initial state is `pending`. An internal owner must reconcile independent choices with the server-side keys separately and address every discrepancy. Preserve regulator-dependent holds until the appropriate written evidence exists. Record source snapshots and the exact commit reviewed. Do not infer TABC approval from completion of this packet.

This is an offline authoring tool, not a learner feature or an assessment-validation system. No personal learner data, network transmission, automatic regulatory disposition, or publication is implemented. The generator and its structural assertions require passing CI before verified integration.

## Offline reconciliation

Use the exact unmodified exported packet, filling only the reviewer and per-item review fields. Use YYYY-MM-DD for the review date, zero-based option indexes, and `pass` or `concern` for each quality dimension. Record evidence checked as text; record proposed revisions and notes as needed. Leave unreviewed fields null and pending dispositions unchanged.

```sh
node scripts/reconcile-instructor-review.mjs /private/path/instructor-review.private.json > /private/path/reconciliation.private.json
```

The report identifies disagreements and incomplete items without printing reviewer identity, actual answer indexes or review notes. It rejects changes to the immutable exported question content and sources. Existing editorial holds remain unresolved even when every reviewer field is favorable. Reconciliation is an editorial check only: it cannot authenticate reviewer identity, verify qualifications or independently establish source accuracy, regulatory authorization, or psychometric validity. Keep both files private, and preserve the exact Git commit reviewed. Test fixtures are synthetic, not instructor evidence.
