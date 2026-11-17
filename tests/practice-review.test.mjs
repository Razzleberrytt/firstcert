import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function load(path, imports = {}) {
  const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    name => {
      if (!Object.hasOwn(imports, name)) throw new Error("Unexpected module: " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const exam = load("lib/course/practice-exam.ts", { "./curriculum": curriculum });
const distractorFeedback = load("lib/course/practice-distractor-feedback.ts");
const remediation = load("lib/course/practice-review.ts", {
  "./curriculum": curriculum, "./practice-exam": exam,
  "./practice-distractor-feedback": distractorFeedback,
});

const navigation = load("lib/course/practice-navigation.ts");
const questions = exam.PRACTICE_QUESTIONS;
const rightAnswers = Object.fromEntries(questions.map(q => [q.id, q.correctIndex]));

test("lesson review aggregates 40 actual questions and five per module", () => {
  const report = remediation.buildPracticeReview(rightAnswers);
  assert.equal(report.ready, true);
  assert.equal(report.correct, 40);
  assert.equal(report.total, 40);
  assert.equal(report.missed, 0);
  assert.equal(report.questions.length, 40);
  assert.equal(report.lessons.length, 8);
  assert.ok(report.lessons.every(l => l.correct === 5 && l.total === 5 &&
    !l.needsReview && l.missedQuestionIds.length === 0));
  assert.deepEqual(report.lessons.map(l => l.lessonId), curriculum.COURSE_LESSONS.map(l => l.id));
  assert.ok(report.questions.every(q =>
    q.selectedAnswer === q.correctAnswer && q.correct === true &&
    q.explanation.length > 20 && q.wrongChoiceFeedback === null));
});

test("missed-item summary preserves selected answer and points to the right lessons", () => {
  const first = questions[0];
  const thirdLesson = questions.find(q => q.lessonId === curriculum.COURSE_LESSONS[2].id);
  const mixed = { ...rightAnswers,
    [first.id]: (first.correctIndex + 1) % first.options.length,
    [thirdLesson.id]: (thirdLesson.correctIndex + 2) % thirdLesson.options.length,
  };
  const report = remediation.buildPracticeReview(mixed);
  assert.equal(report.ready, true);
  assert.equal(report.correct, 38);
  assert.equal(report.missed, 2);
  assert.deepEqual(report.lessons.filter(l => l.needsReview).map(l => l.lessonId),
    [first.lessonId, thirdLesson.lessonId]);
  assert.deepEqual(report.lessons.find(l => l.lessonId === first.lessonId).missedQuestionIds, [first.id]);
  const wrong = report.questions.find(q => q.id === first.id);
  assert.equal(wrong.correct, false);
  assert.equal(wrong.selectedAnswer, first.options[mixed[first.id]]);
  assert.equal(wrong.correctAnswer, first.options[first.correctIndex]);
  assert.ok(wrong.wrongChoiceFeedback?.length > 45);
  assert.notEqual(wrong.wrongChoiceFeedback, wrong.explanation);
  assert.equal(report.lessons.reduce((n, l) => n + l.correct, 0), 38);
});

test("incomplete or tampered answer maps never render misleading feedback", () => {
  const unanswered = { ...rightAnswers };
  delete unanswered[questions[0].id];
  assert.deepEqual(navigation.unansweredPracticePositions(unanswered, questions), [0]);
  assert.equal(remediation.buildPracticeReview(unanswered).ready, false);
  assert.equal(remediation.buildPracticeReview({}).ready, false);
  assert.equal(remediation.buildPracticeReview({ ...rightAnswers, rogue: 1 }).ready, false);
  assert.equal(remediation.buildPracticeReview({ ...rightAnswers, [questions[0].id]: 4 }).ready, false);
  assert.equal(remediation.buildPracticeReview({ ...rightAnswers, [questions[0].id]: -1 }).ready, false);
  assert.equal(remediation.buildPracticeReview({ ...rightAnswers, [questions[0].id]: 0.5 }).ready, false);
  assert.deepEqual(navigation.unansweredPracticePositions(rightAnswers, questions), []);
  assert.deepEqual(navigation.unansweredPracticePositions({}, questions), questions.map((_, i) => i));
});

test("review is shown only after confirmed server grading, with no official completion", () => {
  const player = readFileSync("app/course-preview/CoursePlayer.tsx", "utf8");
  const code = readFileSync("lib/course/practice-review.ts", "utf8");
  assert.match(player, /feedback && latestResult \? latestReview : null/);
  assert.match(player, /setLatestReview\(graded\)/);
  assert.doesNotMatch(player, /import \{[^;]*practice-exam/);
  assert.doesNotMatch(player, /import \{[^;]*practice-review/);
  assert.match(player, /review\?\.ready && review\.correct === latestResult\.correct/);
  assert.match(player, /setLatestResult\(receipt\)/);
  assert.match(player, /course-question-jump-grid/);
  assert.match(player, /unansweredPositions\.includes\(index\)/);
  assert.match(player, /Review this lesson/);
  assert.match(player, /setSelectedId\(lesson\.lessonId\)/);
  assert.match(player, /Your selected answer:/);
  assert.match(player, /Why that choice is misleading:/);
  assert.match(player, /Underlying principle:/);
  assert.match(player, /!item\.correct && item\.wrongChoiceFeedback/);
  assert.match(player, /open=\{!item\.correct\}/);
  assert.match(code, /NONCREDIT remediation summary/);
  assert.doesNotMatch(code, /issueCertificate|submitRoster|officialCredit|realTrainingRecord|approvedCourse:/);
});
