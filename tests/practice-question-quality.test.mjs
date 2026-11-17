import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function load(path, imports = {}) {
  const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    name => {
      if (!Object.hasOwn(imports, name)) throw Error("Unexpected import: " + name);
      return imports[name];
    }, loaded, loaded.exports);
  return loaded.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const bank = load("lib/course/practice-exam.ts", { "./curriculum": curriculum });
const quality = load("lib/course/practice-question-quality.ts");
const evidence = load("lib/course/practice-evidence.ts");
const questions = bank.PRACTICE_QUESTIONS;

test("15 targeted item rewrites maintain 40 stable IDs and source coverage", () => {
  const expected = ["R01", "R03", "R04", "B02", "B03", "I02", "I03", "D03",
    "M01", "M02", "M03", "M04", "F01", "F03", "S02"];
  assert.deepEqual(quality.DISTRACTOR_REVISIONS.map(x => x.questionId), expected);
  assert.equal(quality.DISTRACTOR_REVISION_DATE, "2026-11-16");
  assert.equal(questions.length, 40);
  assert.equal(new Set(questions.map(x => x.id)).size, 40);
  assert.deepEqual(new Set(questions.map(x => x.id)), new Set(evidence.PRACTICE_EVIDENCE.map(x => x.questionId)));
  for (const lesson of curriculum.COURSE_LESSONS) {
    assert.equal(questions.filter(q => q.lessonId === lesson.id).length, 5, lesson.id);
  }
  const reviewed = quality.practiceQuestionQuality(questions);
  assert.deepEqual(reviewed.keyPositionCounts, [10, 10, 10, 10]);
  assert.deepEqual(reviewed.structuralProblems, []);
  assert.equal(reviewed.revisedQuestionCount, 15);
  assert.equal(reviewed.unchangedQuestionCount, 25);
  assert.equal(reviewed.expertItemReviewCompleted, false);
  assert.equal(reviewed.independentlyValidated, false);
  assert.equal(reviewed.scoringChanged, false);
});

test("question-quality guard spots invalid options, stale revisions and concentrated keys", () => {
  const altered = questions.map(q => ({ ...q, options: [...q.options] }));
  altered[0].options[1] = altered[0].options[0];
  altered[1].prompt = "Why?";
  let result = quality.practiceQuestionQuality(altered);
  assert.ok(result.structuralProblems.some(x => x.includes(questions[0].id)));
  assert.ok(result.structuralProblems.some(x => x.includes(questions[1].id)));

  result = quality.practiceQuestionQuality(questions.map(q => ({ ...q, correctIndex: 1 })));
  assert.ok(result.structuralProblems.some(x => x.includes("heavily concentrated")));

  result = quality.practiceQuestionQuality(questions.filter(q => q.id !== "R01"));
  assert.ok(result.structuralProblems.some(x => x.includes("size")));
  assert.ok(result.structuralProblems.some(x => x.includes("distractor revision")));
});

test("private demonstration scoring and regulatory exceptions are untouched", () => {
  assert.equal(bank.PRACTICE_PASS_PERCENT, 70);
  assert.equal(bank.PRACTICE_QUESTION_COUNT, 40);
  const answerFor = correctCount => Object.fromEntries(questions.map((q, i) =>
    [q.id, i < correctCount ? q.correctIndex : (q.correctIndex + 1) % 4]));
  assert.deepEqual(bank.scorePractice(answerFor(28)),
    { correct: 28, total: 40, percent: 70, passed: true });
  assert.equal(bank.scorePractice(answerFor(27)).passed, false);
  assert.deepEqual(Object.fromEntries(
    evidence.PRACTICE_EVIDENCE.filter(x => x.hold !== "none").map(x => [x.questionId, x.hold])),
    {
      D04: "venue-id-policy",
      T02: "state-source-conflict",
      T04: "written-regulator-interpretation",
      S05: "written-regulator-interpretation",
    },
  );
});
