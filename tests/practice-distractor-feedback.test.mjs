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
      if (!Object.hasOwn(imports, name)) throw Error("Unexpected module: " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}

const curriculum = load("lib/course/curriculum.ts");
const exam = load("lib/course/practice-exam.ts", { "./curriculum": curriculum });
const feedback = load("lib/course/practice-distractor-feedback.ts");
const quality = load("lib/course/practice-question-quality.ts");
const review = load("lib/course/practice-review.ts", {
  "./curriculum": curriculum,
  "./practice-exam": exam,
  "./practice-distractor-feedback": feedback,
});
const bank = exam.PRACTICE_QUESTIONS;
const allCorrect = Object.fromEntries(bank.map(q => [q.id, q.correctIndex]));

test("all 40 noncredit questions explain each incorrect choice individually, and never the correct choice", () => {
  assert.equal(feedback.PRACTICE_DISTRACTOR_NOTES.length, 40);
  const revised = quality.DISTRACTOR_REVISIONS.map(item => item.questionId);
  const annotated = feedback.PRACTICE_DISTRACTOR_NOTES.map(item => item.questionId);
  assert.ok(revised.every(id => annotated.includes(id)));
  assert.deepEqual(new Set(annotated), new Set(bank.map(q => q.id)));
  assert.equal(new Set(annotated).size, 40);
  let total = 0;
  for (const item of feedback.PRACTICE_DISTRACTOR_NOTES) {
    const question = bank.find(q => q.id === item.questionId);
    assert.ok(question, item.questionId);
    const keys = Object.keys(item.wrongChoiceNotes).map(Number).sort((a, b) => a - b);
    assert.deepEqual(keys, [0,1,2,3].filter(index => index !== question.correctIndex));
    for (const key of keys) {
      const note = item.wrongChoiceNotes[key];
      assert.ok(note.length >= 65, item.questionId + " option " + key);
      assert.ok(!note.toLowerCase().includes("option " + String.fromCharCode(65+question.correctIndex) + " is correct"));
      assert.equal(feedback.feedbackForWrongChoice(item.questionId, key), note);
      total++;
    }
    assert.equal(feedback.feedbackForWrongChoice(item.questionId, question.correctIndex), null);
  }
  assert.equal(total, 120);
});

test("after successful grade, selected wrong choice yields targeted feedback and correct choice never does", () => {
  const right = review.buildPracticeReview(allCorrect);
  assert.equal(right.ready, true);
  assert.ok(right.questions.every(q => q.correct && q.wrongChoiceFeedback === null));
  for (const item of feedback.PRACTICE_DISTRACTOR_NOTES) {
    const q = bank.find(q => q.id === item.questionId);
    for (let index = 0; index < 4; index++) {
      if (index === q.correctIndex) continue;
      const attempt = review.buildPracticeReview({ ...allCorrect, [q.id]: index });
      assert.equal(attempt.correct, 39);
      assert.equal(attempt.missed, 1);
      const target = attempt.questions.find(x => x.id === q.id);
      assert.equal(target.correct, false);
      assert.equal(target.answerIndex, index);
      assert.equal(target.wrongChoiceFeedback, item.wrongChoiceNotes[index]);
      assert.equal(target.selectedAnswer, q.options[index]);
      assert.equal(target.correctAnswer, q.options[q.correctIndex]);
    }
  }
  // Full-bank coverage means no missed question falls back to generic-only feedback.
  const allWrong = Object.fromEntries(bank.map(q => [q.id, (q.correctIndex + 1) % 4]));
  const allMissedReview = review.buildPracticeReview(allWrong);
  assert.equal(allMissedReview.correct, 0);
  assert.equal(allMissedReview.missed, 40);
  assert.ok(allMissedReview.questions.every(q => !q.correct && q.wrongChoiceFeedback?.length >= 65));
});

test("incomplete grading data and attempt history never expose misconception notes", () => {
  assert.equal(review.buildPracticeReview({}).ready, false);
  const invalid = review.buildPracticeReview({ ...allCorrect, fake: 0 });
  assert.deepEqual(invalid.questions, []);
  const route = readFileSync("app/course-preview/api/practice/route.ts", "utf8");
  const player = readFileSync("app/course-preview/CoursePlayer.tsx", "utf8");
  const page = readFileSync("app/course-preview/page.tsx", "utf8");
  assert.match(route, /const review = buildPracticeReview/);
  assert.match(route, /if \(!review\.ready/);
  assert.match(route, /return reply\(200, \{ attempts, officialCredit: false \}\)/);
  assert.match(route, /attempt, attempts: updated, review, officialCredit: false/);
  assert.doesNotMatch(player, /from ["'].*practice-distractor-feedback/);
  assert.doesNotMatch(player, /from ["'].*practice-exam/);
  assert.doesNotMatch(page, /wrongChoiceFeedback|practice-distractor-feedback/);
  assert.match(player, /feedback && latestResult \? latestReview : null/);
  assert.match(player, /!item\.correct && item\.wrongChoiceFeedback/);
  assert.match(player, /Why that choice is misleading:/);
});
