import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const player = readFileSync("app/course-preview/CoursePlayer.tsx", "utf8");
const styles = readFileSync("app/globals.css", "utf8");
const route = readFileSync("app/course-preview/api/practice/route.ts", "utf8");

test("lesson, question, practice overview and graded result each have focusable targets", () => {
  for (const name of ["lessonHeadingRef", "practiceHeadingRef", "questionHeadingRef", "resultHeadingRef"]) {
    assert.match(player, new RegExp("const " + name + " = useRef<HTMLHeadingElement>"));
    assert.match(player, new RegExp("ref=\\{" + name + "\\} tabIndex=\\{-1\\}"));
  }
  assert.match(player, /previousViewKeyRef = useRef<string \| null>\(null\)/);
  assert.match(player, /if \(previousKey === null \|\| previousKey === viewKey\) return/);
  assert.match(player, /"lesson:" \+ activeLesson\.id/);
  assert.match(player, /"practice:question:" \+ questionIndex/);
  assert.match(player, /"practice:results"/);
  assert.match(player, /"practice:overview"/);
  assert.match(player, /lessonHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /questionHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /practiceHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /resultHeadingRef\.current\?\.focus\(\)/);
});

test("practice uses native radio semantics, a scoped progress status, and no full-page live announcements", () => {
  assert.ok(player.includes('<section className="course-content" aria-label="Selected draft course content" id="course-main" tabIndex={-1}>'));
  assert.doesNotMatch(player, /className="course-content" aria-live/);
  assert.doesNotMatch(player, /className="course-results" role="status"/);
  assert.match(player, /<span role="status" aria-live="polite" aria-atomic="true">\{completedAnswers\} answered<\/span>/);
  assert.match(player, /<fieldset aria-describedby="practice-keyboard-help">/);
  assert.match(player, /<legend>\{currentQuestion\.prompt\}<\/legend>/);
  assert.match(player, /<input type="radio" name=\{currentQuestion\.id\}/);
  assert.match(player, /id="practice-keyboard-help"/);
  assert.match(player, /aria-current=\{index === questionIndex \? "step" : undefined\}/);
  assert.match(player, /role="alert" className="form-message"/);
  assert.match(player, /feedback && latestResult \? latestReview : null/);
  assert.doesNotMatch(player, /from ["'].*practice-exam/);
  assert.match(route, /return reply\(200, \{ attempts, officialCredit: false \}\)/);
});

test("visible focus and mobile hit areas survive style edits without relying on a motion effect", () => {
  assert.match(styles, /\.course-focus-heading:focus\s*\{[^}]*outline: 3px/);
  assert.match(styles, /\.course-answer\s*\{ min-height: 44px; \}/);
  assert.match(styles, /\.course-actions button\s*\{ min-height: 44px; \}/);
  assert.match(styles, /\.course-question-jump-item\s*\{ min-width: 44px; min-height: 44px; \}/);
  assert.match(styles, /\.course-question-top\s*\{ flex-wrap: wrap;/);
  assert.match(styles, /@media \(max-width: 560px\)/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(styles, /\.course-answer input:focus-visible/);
});

test("keyboard skip target and formative retry focus remain protected against regressions", () => {
  const check = readFileSync("app/course-preview/LessonKnowledgeCheck.tsx", "utf8");
  assert.match(player, /className="course-skip-link" href="#course-main"/);
  assert.match(player, /id="course-main" tabIndex=\{-1\}/);
  assert.match(check, /feedbackRef\.current\?\.focus\(\)/);
  assert.match(check, /firstChoiceRef\.current\?\.focus\(\)/);
  assert.match(check, /\[checked, passed\]/);
  assert.match(check, /className="knowledge-pass course-focus-heading"/);
  assert.match(styles, /\.course-skip-link:focus-visible/);
  assert.match(styles, /\.course-content:focus/);
  assert.match(styles, /\.course-actions button \{ flex: 1 1 100%; min-width: 0; \}/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\) \{\s*html \{ scroll-behavior: auto; \}/);
});
