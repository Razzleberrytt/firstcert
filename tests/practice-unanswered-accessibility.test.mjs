import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const player = readFileSync("app/course-preview/CoursePlayer.tsx", "utf8");
const styles = readFileSync("app/globals.css", "utf8");
const route = readFileSync("app/course-preview/api/practice/route.ts", "utf8");
const tsNavigation = readFileSync("lib/course/practice-navigation.ts", "utf8");
const js = ts.transpileModule(tsNavigation, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const compiledModule = { exports: {} };
new Function("module", "exports", js)(compiledModule, compiledModule.exports);
const { unansweredPracticePositions } = compiledModule.exports;

test("private practice question-jump controls expose a semantic navigation landmark", () => {
  assert.match(player, /<nav className="course-question-jump-grid" aria-label="Practice question navigation">/);
  assert.match(player, /aria-current=\{index === questionIndex \? "step" : undefined\}/);
  assert.match(player, /aria-label=\{"Question " \+ \(index \+ 1\)/);
  assert.match(player, /\{completedAnswers\} answered<\/span>/);
  assert.match(player, /<fieldset aria-describedby="practice-keyboard-help">/);
  assert.match(player, /<legend>\{currentQuestion\.prompt\}<\/legend>/);
  assert.doesNotMatch(player, /className="course-content" aria-live="polite"/);
});

test("first-unanswered navigation has a valid destination when final-question grading is blocked", () => {
  const questions = ["A", "B", "C", "D"].map(id => ({ id, options: ["yes", "no"] }));
  const answers = { A: 0, C: 1, D: 0 };
  const missing = unansweredPracticePositions(answers, questions);
  assert.deepEqual(missing, [1]);
  assert.equal(missing[0], 1);
  assert.deepEqual(unansweredPracticePositions({ A: 0, B: 0, C: 1, D: 0 }, questions), []);
  assert.match(player, /questionIndex === questions\.length - 1 && completedAnswers < questions\.length/);
  assert.match(player, /onClick=\{\(\) => setQuestionIndex\(unansweredPositions\[0\]\)\}/);
  assert.match(player, /Go to first unanswered question/);
  assert.match(player, /disabled=\{completedAnswers !== questions\.length \|\| busy\}/);
  assert.match(player, /questionHeadingRef\.current\?\.focus\(\)/);
});

test("result region has a spoken heading but only follows confirmed server grading", () => {
  assert.match(player, /className="course-results" role="region" aria-labelledby="practice-result-heading"/);
  assert.match(player, /id="practice-result-heading" ref=\{resultHeadingRef\} tabIndex=\{-1\}/);
  assert.match(player, /feedback && latestResult \? latestReview : null/);
  assert.match(player, /if \(previousKey === null \|\| previousKey === viewKey\) return/);
  assert.match(player, /resultHeadingRef\.current\?\.focus\(\)/);
  assert.match(route, /return reply\(200, \{ attempts, officialCredit: false \}\)/);
  assert.doesNotMatch(player, /from ["'].*practice-exam/);
});

test("unfinished-question action stays readable with touch-sized control", () => {
  assert.match(styles, /\.course-unanswered-help button \{ min-height: 44px; \}/);
  assert.match(styles, /\.course-unanswered-help button \{ width: 100%; white-space: normal/);
  assert.match(styles, /@media \(max-width: 560px\)/);
});
