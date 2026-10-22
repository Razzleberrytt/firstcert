# Architecture blueprint (v0.1)

## Proposed stack
- UI and server routes: Next.js 16 App Router, TypeScript, React.
- Styling: native CSS until recurring complexity justifies a component library.
- Tests: Node built-in test runner for deterministic logic; browser/accessibility test tooling added as workflows mature.
- CI: GitHub Actions for typecheck, unit tests, production build.
- Hosting: undecided; requires server runtime and secure secrets for authenticated production flows.
- Auth, database, payment provider and email: undecided. Choose against a security and regulatory requirements matrix, not convenience alone.

## Planned logical modules (not implemented)
- identity: verified login, consent, roles, account recovery.
- catalog: approved course versions and effective dates.
- enrollment: purchase lifecycle, eligibility and state transitions.
- learning: immutable lesson versions, resume positions and completion evidence.
- assessment: server-authoritative exam rules and attempt records.
- compliance: reporting queue, acknowledgments, idempotency keys and exception handling.
- audit: append-oriented access/change events and evidence exports.
- operations: monitoring, reconciliations, support and dispute handling.

## Data model draft
Entities: User, LearnerProfile, Course, CourseVersion, Module, Lesson, Enrollment, LessonProgress, Assessment, Attempt, CompletionEvidence, ReportBatch, ReportReceipt, PaymentReference, AuditEvent.
No real learner data until authorization, privacy and security controls are reviewed. Payment card numbers remain exclusively with a vetted processor.

## Security defaults
- Keep admin and student privileges strictly separated.
- Enforce authorization on the server, never only in UI.
- Use least-privilege service access and secret management.
- Prefer minimum personal data and defined retention windows.
- Use idempotency for purchasing, course completion and reporting.
- Ensure error messages do not expose sensitive data.
- Do not deploy official workflows before a verified regulatory requirements matrix exists.

## Build order
Public informational shell → UI components and accessibility → mock learner flow → mock progress engine → mock admin shell → regulatory answer mapping → production architecture decision → gated implementation.

