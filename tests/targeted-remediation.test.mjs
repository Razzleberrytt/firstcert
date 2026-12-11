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
const { COURSE_LESSONS } = load("lib/course/curriculum.ts");
const { REMEDIATION_EXERCISES, targetedRemediation } = load("lib/course/targeted-remediation.ts");
const lesson = (id, missed) => ({ lessonId: id, title: id, total: 5, correct: 5 - missed, needsReview: missed > 0, missedQuestionIds: [] });
test("all eight topics have two distinct formative exercises", () => {
  assert.deepEqual(Object.keys(REMEDIATION_EXERCISES).sort(), COURSE_LESSONS.map(l => l.id).sort());
  const exercises = Object.values(REMEDIATION_EXERCISES).flat();
  assert.equal(exercises.length, 16);
  assert.equal(new Set(exercises.map(e => e.prompt)).size, 16);
  for (const e of exercises) {
    assert.equal(new Set(e.options).size, 3);
    assert.ok([0, 1, 2].includes(e.preferred));
    assert.ok(e.feedback.length > 20);
  }
});
test("remediation ranks missed topics and excludes mastered or unconfirmed topics", () => {
  const lessons = [lesson("bac", 1), lesson("refusal", 4), lesson("monitoring", 0), lesson("unknown", 5), lesson("impairment", 2)];
  assert.deepEqual(targetedRemediation({ ready: true, lessons }).map(t => [t.lessonId, t.missed]), [["refusal", 4], ["impairment", 2], ["bac", 1]]);
  assert.deepEqual(targetedRemediation({ ready: false, lessons }), []);
  assert.deepEqual(targetedRemediation({ ready: true, lessons: [lesson("bac", 0)] }), []);
});
test("all 256 weak-topic subsets select exactly their corresponding exercises", () => {
  for (let mask = 0; mask < 256; mask++) {
    const lessons = COURSE_LESSONS.map((l, i) => lesson(l.id, mask & (1 << i) ? 1 : 0));
    const selected = targetedRemediation({ ready: true, lessons });
    assert.deepEqual(selected.map(t => t.lessonId), lessons.filter(l => l.needsReview).map(l => l.lessonId));
    assert.equal(selected.flatMap(t => t.exercises).length, selected.length * 2);
  }
});
test("formative UI remains local and is connected only to post-grade review", () => {
  const ui = readFileSync(new URL("../app/course-preview/TargetedRemediation.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(ui, /fetch\(|localStorage|sessionStorage/);
  assert.match(ui, /Retry this exercise/);
  assert.match(ui, /disabled=\{choice === null\}/);
  const player = readFileSync(new URL("../app/course-preview/CoursePlayer.tsx", import.meta.url), "utf8");
  assert.match(player, /<TargetedRemediation review=\{review\} \/>/);
  assert.ok(player.indexOf("<TargetedRemediation review={review} />") > player.indexOf("review?.ready && review.correct === latestResult.correct"));
});
