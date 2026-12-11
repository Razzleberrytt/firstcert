import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
function load(path) {
  const js = ts.transpileModule(readFileSync(new URL("../" + path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", js)(m, m.exports);
  return m.exports;
}
test("all eight modules have complete, unique noncredit recall aids", () => {
  const { COURSE_LESSONS } = load("lib/course/curriculum.ts");
  const { LESSON_RECALL } = load("lib/course/lesson-recall.ts");
  assert.equal(COURSE_LESSONS.length, 8);
  assert.deepEqual(Object.keys(LESSON_RECALL).sort(), COURSE_LESSONS.map(l => l.id).sort());
  for (const guide of Object.values(LESSON_RECALL)) {
    assert.equal(guide.steps.length, 3);
    assert.equal(new Set(guide.steps).size, 3);
    assert.ok([...guide.steps, guide.avoid, guide.question, guide.answer].every(s => typeof s === "string" && s.trim().length > 15));
  }
  assert.equal(new Set(Object.values(LESSON_RECALL).map(g => g.question)).size, 8);
  assert.match(LESSON_RECALL.impairment.answer, /911/);
  assert.match(LESSON_RECALL.tennessee.answer, /clarification/);
  const ui = readFileSync(new URL("../app/course-preview/CoursePlayer.tsx", import.meta.url), "utf8");
  assert.match(ui, /Take it into your next shift/);
  assert.match(ui, /<summary>Compare your answer<\/summary>/);
});
