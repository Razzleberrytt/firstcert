import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const handout = readFileSync("app/course-preview/handout/page.tsx", "utf8");
const manual = readFileSync("app/course-preview/manual/page.tsx", "utf8");
function load(path) {
  const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    () => { throw new Error("Unexpected import in " + path); }, loaded, loaded.exports,
  );
  return loaded.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const reflections = load("lib/course/learner-workbook-prompts.ts").LEARNER_WORKBOOK_REFLECTION;

test("learner handout stays private, unindexed, and non-credit", () => {
  assert.match(handout, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(handout, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(handout, /robots: \{ index: false, follow: false \}/);
  assert.match(handout, /NOT TABC APPROVED\. NON-CREDIT DRAFT\./);
  assert.match(handout, /proof of attendance, an examination, a completion certificate/);
});

test("learner handout contains curriculum teaching text and prompts without instructor answers", () => {
  assert.match(handout, /COURSE_LESSONS\.map/);
  assert.match(handout, /lesson\.sections\.map/);
  assert.match(handout, /lesson\.exercise\.prompt/);
  assert.match(handout, /lesson\.sources\.map/);
  assert.match(handout, /LEARNER_WORKBOOK_REFLECTION\[lesson\.id\]\?\.map/);
  assert.match(handout, /role="group"/);
  assert.doesNotMatch(handout, /modelResponse|PRACTICE_QUESTIONS|LESSON_CHECKS/);
});

test("every lesson has two distinct, learner-facing reflection prompts", () => {
  assert.deepEqual(Object.keys(reflections).sort(), curriculum.COURSE_LESSONS.map(l => l.id).sort());
  for (const lesson of curriculum.COURSE_LESSONS) {
    const prompts = reflections[lesson.id];
    assert.equal(prompts.length, 2, lesson.id);
    assert.equal(new Set(prompts).size, 2, lesson.id);
    assert.ok(prompts.every(prompt => prompt.trim().length > 50), lesson.id);
  }
});

test("instructor manual links to the learner handout and retains print control", () => {
  assert.match(manual, /href="\/course-preview\/handout"/);
  assert.match(manual, /<PrintWorkbookButton \/>/);
});
