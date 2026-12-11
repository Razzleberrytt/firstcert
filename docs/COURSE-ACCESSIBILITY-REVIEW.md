# Private course studio accessibility pass — 2026-11-16

**Status:** Code-level remediation; independent accessibility testing still required.
**Scope:** Disabled-by-default private reviewer course and noncredit practice UI.
**No TABC authorization, official attendance evidence or public release.**

## Changes

1. **Focus follows the learner's requested view** rather than remaining on a
   button above newly rendered content. On a module switch, focus goes to its
   heading. On a practice start or question change (Previous, Next, or question
   navigation), focus goes to the numbered question heading. On confirmed
   grading, focus moves to the result heading. View-attempt-history returns
   focus to the practice overview. These headings use `tabIndex=-1` so the
   programmatic focus target is not an extra Tab stop.
2. **Do not hijack focus while typing or selecting.** The effect ignores the
   first render and only fires when the active view identity changes. It does
   not fire when a radio answer changes, a notes field receives input, or a
   `details` disclosure is toggled.
3. **Avoid large screen-reader announcements.** The former `aria-live="polite"`
   on the entire course body, and `role="status"` on the whole expanded grading
   result, have been removed. A short answered-count status remains in the
   practice question header; semantic headings and focus provide navigation.
4. **Preserve native keyboard behavior.** The radio group remains a fieldset
   with a legend and one shared radio name. A short help sentence explains
   Tab, arrow-key and Previous/Next navigation. The existing question jump
   controls remain genuine buttons with `aria-current="step"` on the active
   item and explicit answered/unanswered names.
5. **Visible and touch-friendly controls.** New focused headings show a visible
   3-pixel outline. Practice answer labels, action buttons, and jump targets
   have at least 44 CSS pixels of target height (jump targets also width).
   Long text wraps and narrow-screen grid spacing is improved. No focus
   behavior depends on animation.

These changes are specific technical fixes, **not a claim of WCAG conformance**.
The static code-level regression tests cover focus target wiring, scoped live
regions, input semantics, style guards and existing server-only answer review.
Production private-route HTTP tests also continue to verify the preview stays
locked without authorization.

## Human verification checklist still required

The following checks **have not been performed** in a real assistive-technology
browser, and must not be marked passed based on static tests:

- On Windows/Chrome or Edge with NVDA: Tab through the course outline; switch
  lessons; verify the new heading is announced and repeated typing does not
  unexpectedly steal focus.
- In practice: use keyboard only to choose an answer with arrow keys, move Next
  and Previous, open the jump disclosure, choose an unanswered item and return
  without losing the selected answer. Verify the numbered heading and question
  legend are spoken in a useful order.
- Grade a complete private, synthetic attempt: verify the result heading is
  announced once, wrong-answer explanations are navigable, and the read-only
  attempt history never exposes any key.
- Repeat on iOS Safari/VoiceOver and at 200% and 400% zoom/reflow. Test
  at a 320-CSS-pixel viewport and check for clipped labels, scrolling traps
  or controls smaller than their target areas.
- Verify mobile keyboard, pointer, voice-control, reduced-motion settings,
  and normal/reversed tab order; inspect visual focus, contrast and form errors.
- Independently assess accessibility, content accuracy, fairness, language,
  accommodations, and all legal/TABC delivery requirements before considering
  public training.

## Unchanged release constraints

The source-linked 40-question private bank, 120 wrong-choice remediation notes,
70% noncredit demo threshold, two session-bound demo attempts, source-review
holds, server-only answer keys, and fail-closed regulatory guards remain in place.
No actual learner enrollment, identity or instruction-time attestation, payments,
qualifying certificates, or government reporting are enabled.

## Additional private practice navigation follow-up — November 16, 2026

A follow-up to the initial focus remediation improves the *last-question*
incomplete-answer state. Rather than presenting only a disabled Grade button
and instructions to search the forty-item grid, the private practice player
offers a keyboard-focusable **Go to first unanswered question** action.
The existing focus-controller moves focus to the destination question heading.
The jump grid is now a semantic `nav` landmark with its original active-step
and answered-state labels. The post-grade review is a named region associated
with its already focusable result heading.

Automated regression tests verify the unanswered-target logic and UI markup.
They **do not** establish assistive-technology, 320px reflow or WCAG
conformance; the manual checks above remain open. No graded responses,
answer-key fields, attendance, certificates or TABC reporting change.

## Automated real-browser verification lane — November 17, 2026

The production verification job now installs an isolated, exact-version lockfile-backed
Playwright Core Chromium runner and executes `scripts/course-browser-a11y.mjs`.
The runner starts the production build on an ephemeral loopback port using
random synthetic private-preview credentials. It blocks off-origin browser
requests and uses no actual learner data, real accounts, or government systems.

The executable browser smoke covers the locked preview and authenticated
session, Tab/Enter skip navigation, a failed three-question lesson check and
retry, all eight lesson-completion transitions, practice focus on start,
Previous/Next and jump navigation with selected-answer persistence, native
radio keyboard activation and arrows, the first-unanswered shortcut,
a 320 CSS-pixel viewport, touch-area bounds, reduced-motion computed style,
a complete signed 39/40 practice submission, focus on the confirmed result,
targeted wrong-answer feedback and read-only history isolation.

A passing run provides evidence of these **specific Chromium interactions**;
see the corresponding GitHub Actions result. It is not proof of WCAG
conformance, assistive-technology speech behavior, Safari/iOS operation,
arbitrary zoom/reflow, visual contrast, or independent expert review. The
manual checklist above remains open for those checks. The existing HTTP,
regulatory and database security tests also remain required.

To reproduce locally from a production build (Node 22; disposable installation):
```sh
npm ci
npm run build
npm ci --prefix scripts/browser-test
scripts/browser-test/node_modules/.bin/playwright-core install chromium
FIRSTCERT_BROWSER_DEPS=scripts/browser-test node scripts/course-browser-a11y.mjs
```

The isolated dependency is installed with `npm ci` using the committed lockfile. Its registry integrity matches the Playwright Core 1.56.1 entry in the public Microsoft vscode-bisect and WordPress blueprints lockfiles.

No application dependency, learner entitlement, public route, assessment
credit, payment or TABC authorization is added by this verification lane.

## Firefox verification extension — December 10, 2026

The same production-browser scenario now supports Chromium (the default) and
Firefox via the pinned, isolated Playwright Core installation. CI installs both
browser engines and requires the same assertions in each, using a fresh localhost
server and synthetic reviewer credentials per run. No cookie security or
application behavior is relaxed for browser compatibility. Unsupported engine
names fail explicitly rather than silently selecting a fallback.

To reproduce the added lane after building and installing the isolated runner:

```sh
scripts/browser-test/node_modules/.bin/playwright-core install --with-deps firefox
FIRSTCERT_BROWSER_DEPS=scripts/browser-test FIRSTCERT_BROWSER_ENGINE=firefox node scripts/course-browser-a11y.mjs
````

Firefox verification is pending until the corresponding CI step succeeds. A
passing run is evidence only for the scripted Firefox interactions, not native
screen-reader speech, WebKit/Safari/iOS, WCAG conformance, contrast or manual
zoom testing. All existing private noncredit and regulatory release gates remain.

## Actual browser reviewer session lifecycle

The browser smoke now submits the actual password form (first a rejected synthetic password, then a valid one), exercises the course, activates the real lock button, confirms both cookies are gone and protected history is unauthorized, and unlocks again to check empty history. These assertions require successful Chromium and Firefox CI runs. Local editorial notes are intentionally retained; cookie deletion does not revoke previously copied stateless tokens. No regulatory or learner authorization is added.

## Branching decision lab browser verification

The production browser smoke now also visits all twelve workplace cases and all three first-decision branches per case (36 browser walkthroughs per engine), using one representative follow-up answer per branch. It verifies the actual consequence, second question, individualized recap, focus, unique reviewed-case counts, persistence after reload and reset. Unit tests separately enumerate all 108 complete decision paths. Results remain pending until exact-head Chromium and Firefox CI passes. The exercises are private, fictional and noncredit, and do not establish instructional or regulatory approval.
