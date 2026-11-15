import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function source(path) { return readFileSync(path, "utf8"); }
function transpile(path, moduleImports = {}) {
  const output = ts.transpileModule(source(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const cjs = { exports: {} };
  new Function("require", "module", "exports", output)(
    (name) => {
      if (!Object.hasOwn(moduleImports, name)) throw new Error("Unexpected import " + name);
      return moduleImports[name];
    },
    cjs, cjs.exports);
  return cjs.exports;
}

const curriculum = transpile("lib/course/curriculum.ts");
const checks = transpile("lib/course/lesson-checks.ts", { "./curriculum": curriculum });
const practice = transpile("lib/course/practice-exam.ts", { "./curriculum": curriculum });

test("each draft lesson has exactly three original, uniquely named knowledge checks", () => {
  assert.equal(checks.LESSON_CHECKS.length, curriculum.COURSE_LESSONS.length);
  assert.equal(checks.TOTAL_CHECK_QUESTIONS, 24);
  assert.equal(new Set(checks.LESSON_CHECKS.map((c) => c.lessonId)).size, 8);
  const practices = new Set(practice.PRACTICE_QUESTIONS.map((q) => q.id));
  const all = checks.LESSON_CHECKS.flatMap((c) => c.questions);
  assert.equal(new Set(all.map((q) => q.id)).size, 24);
  for (const lesson of curriculum.COURSE_LESSONS) {
    const check = checks.LESSON_CHECKS.find((c) => c.lessonId === lesson.id);
    assert.ok(check);
    assert.equal(check.questions.length, 3);
    for (const question of check.questions) {
      assert.ok(question.prompt.length >= 30);
      assert.equal(question.options.length, 3);
      assert.equal(new Set(question.options).size, 3);
      assert.ok([0, 1, 2].includes(question.correctIndex));
      assert.ok(question.explanation.length >= 50);
      assert.equal(practices.has(question.id), false);
    }
  }
});

test("formative checks never pass with skipped, invalid or incorrect answers", () => {
  const first = checks.LESSON_CHECKS[0];
  const answers = Object.fromEntries(first.questions.map((q) => [q.id, q.correctIndex]));
  assert.deepEqual(checks.gradeLessonCheck(first.lessonId, answers), {
    complete: true, correct: 3, total: 3, passed: true,
  });
  const oneWrong = { ...answers, [first.questions[0].id]: (first.questions[0].correctIndex + 1) % 3 };
  assert.equal(checks.gradeLessonCheck(first.lessonId, oneWrong).passed, false);
  assert.equal(checks.gradeLessonCheck(first.lessonId, oneWrong).correct, 2);
  const skipped = { ...answers };
  delete skipped[first.questions[0].id];
  assert.equal(checks.gradeLessonCheck(first.lessonId, skipped).complete, false);
  assert.equal(checks.gradeLessonCheck(first.lessonId, skipped).passed, false);
  assert.equal(checks.gradeLessonCheck(first.lessonId, { ...answers, [first.questions[1].id]: 7 }).passed, false);
  assert.throws(() => checks.gradeLessonCheck("does-not-exist", answers), /Unknown/);
});

test("lesson player gates review until knowledge-check success, without issuing credit", () => {
  const player = source("app/course-preview/CoursePlayer.tsx");
  const form = source("app/course-preview/LessonKnowledgeCheck.tsx");
  const manual = source("app/course-preview/manual/page.tsx");
  assert.match(player, /import LessonKnowledgeCheck from "\.\/LessonKnowledgeCheck"/);
  assert.match(player, /disabled=\{!completed\.includes\(activeLesson\.id\) && !passedChecks\.includes\(activeLesson\.id\)\}/);
  assert.match(player, /onPass=\{\(\) => setPassedChecks/);
  assert.match(player, /STORAGE_KEY = "firstcert:studio:" \+ COURSE_VERSION \+ ":" \+ LESSON_CHECK_VERSION/);
  assert.match(form, /gradeLessonCheck\(lessonId, answers\)/);
  assert.match(form, /if \(result\.passed\) onPass\(\)/);
  assert.match(form, /not verified attendance or a TABC examination/);
  assert.match(manual, /LESSON_CHECKS/);
  assert.doesNotMatch(form, /issueCertificate|submitRoster|officialCredit: true/);
});
