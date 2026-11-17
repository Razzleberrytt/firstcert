import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const read = path => readFileSync(path, "utf8");
function load(path) {
  const compiled = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", compiled)(m, m.exports);
  return m.exports;
}
const focus = load("lib/course/accessible-focus.ts");

test("course focus destinations follow navigation and server-grade transitions", () => {
  const base = { selectedId: "responsibility", examStarted: false,
    feedback: false, hasResult: false, questionIndex: 0 };
  assert.equal(focus.courseFocusKey(base), "lesson:responsibility");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "impairment" }), "lesson:impairment");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "practice" }), "practice");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "practice", examStarted: true }),
    "question:0");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "practice", examStarted: true, questionIndex: 26 }),
    "question:26");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "practice", examStarted: true,
    questionIndex: 26, feedback: true, hasResult: false }), "question:26");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "practice", examStarted: true,
    questionIndex: 26, feedback: true, hasResult: true }), "results");
  assert.equal(focus.courseFocusKey({ ...base, selectedId: "practice", examStarted: false,
    questionIndex: 26, feedback: false, hasResult: true }), "practice");
});

test("radio selections do not alter a view's focus key", () => {
  const state = { selectedId: "practice", examStarted: true, feedback: false,
    hasResult: false, questionIndex: 19 };
  const before = focus.courseFocusKey(state);
  assert.equal(before, "question:19");
  assert.equal(focus.courseFocusKey({ ...state }), before);
  const player = read("app/course-preview/CoursePlayer.tsx");
  const focusStart = player.indexOf("const focusKey = courseFocusKey(");
  const focusEnd = player.indexOf("useEffect(() =>", focusStart);
  assert.ok(focusStart > -1 && focusEnd > focusStart);
  assert.doesNotMatch(player.slice(focusStart, focusEnd), /answers|completedAnswers|error/);
  assert.match(player, /\[focusKey\]/);
});

test("course changes have visible semantic focus targets without verbose entire-pane announcements", () => {
  const player = read("app/course-preview/CoursePlayer.tsx");
  assert.match(player, /useRef<HTMLHeadingElement>/);
  assert.match(player, /focusInitialized\.current = true;/);
  assert.match(player, /lessonHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /practiceHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /questionHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /resultsHeadingRef\.current\?\.focus\(\)/);
  assert.match(player, /href="#course-main"/);
  assert.match(player, /id="course-main"/);
  assert.match(player, /tabIndex=\{-1\}/);
  assert.match(player, /aria-describedby="practice-current-prompt"/);
  assert.match(player, /<legend id="practice-current-prompt">/);
  assert.match(player, /<fieldset key=\{currentQuestion\.id\}>/);
  assert.match(player, /aria-current=\{index === questionIndex \? "step" : undefined\}/);
  assert.doesNotMatch(player, /className="course-content" aria-live=/);
  assert.doesNotMatch(player, /className="course-results" role="status"/);
  assert.match(player, /role="alert" className="form-message"/);
  assert.match(player, /feedback && latestResult \? latestReview : null/);
});

test("lesson formative check announces completion and restores radio focus on retry", () => {
  const check = read("app/course-preview/LessonKnowledgeCheck.tsx");
  assert.match(check, /const feedbackRef = useRef<HTMLParagraphElement>/);
  assert.match(check, /const firstChoiceRef = useRef<HTMLInputElement>/);
  assert.match(check, /feedbackRef\.current\?\.focus\(\)/);
  assert.match(check, /firstChoiceRef\.current\?\.focus\(\)/);
  assert.match(check, /\[checked, passed\]/);
  assert.match(check, /ref=\{index === 0 && choiceIndex === 0 \? firstChoiceRef : undefined\}/);
  assert.match(check, /ref=\{feedbackRef\} tabIndex=\{-1\}/);
  assert.match(check, /className="knowledge-pass course-focus-target"/);
});

test("focus outline, small-screen touch layout and reduced motion have scoped styles", () => {
  const css = read("app/globals.css");
  assert.match(css, /\.course-skip-link:focus-visible/);
  assert.match(css, /\.course-focus-target:focus/);
  assert.match(css, /\.course-answer \{ overflow-wrap: anywhere; min-height: 44px; \}/);
  assert.match(css, /@media \(max-width: 560px\)/);
  assert.match(css, /\.course-actions button \{ flex: 1 1 100%; min-width: 0; \}/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /html \{ scroll-behavior: auto; \}/);
  const source = read("lib/course/accessible-focus.ts");
  assert.match(source, /NONCREDIT/);
});
