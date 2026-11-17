import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as crypto from "node:crypto";
import ts from "typescript";

function text(path) { return readFileSync(path, "utf8"); }

function loadTs(path, imports = {}) {
  const source = text(path);
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const loadedModule = { exports: {} };
  const req = (name) => {
    if (Object.hasOwn(imports, name)) return imports[name];
    throw new Error("Unexpected import in " + path + ": " + name);
  };
  new Function("require", "module", "exports", compiled)(req, loadedModule, loadedModule.exports);
  return loadedModule.exports;
}

const curriculum = loadTs("lib/course/curriculum.ts");
const practice = loadTs("lib/course/practice-exam.ts", { "./curriculum": curriculum });
const agenda = loadTs("lib/course/instructor-agenda.ts", { "./curriculum": curriculum });

test("course draft has eight independent, source-backed lessons totaling 230 planned minutes", () => {
  assert.equal(curriculum.COURSE_LESSONS.length, 8);
  assert.equal(curriculum.TOTAL_PLANNED_MINUTES, 230);
  assert.equal(new Set(curriculum.COURSE_LESSONS.map((l) => l.id)).size, 8);
  for (const lesson of curriculum.COURSE_LESSONS) {
    assert.ok(lesson.plannedMinutes >= 15);
    assert.ok(lesson.sections.length >= 5, lesson.id);
    assert.ok(lesson.objective.length > 40, lesson.id);
    assert.ok(lesson.exercise.prompt && lesson.exercise.modelResponse);
    assert.ok(lesson.sources.every((url) => url.startsWith("https://")));
  }
});

test("40 original, uniquely identified practice questions map five each to the eight modules", () => {
  const questions = practice.PRACTICE_QUESTIONS;
  assert.equal(questions.length, 40);
  assert.equal(practice.PRACTICE_QUESTION_COUNT, 40);
  assert.equal(new Set(questions.map((q) => q.id)).size, 40);
  assert.equal(practice.PRACTICE_PASS_PERCENT, 70);
  for (const lesson of curriculum.COURSE_LESSONS) {
    assert.equal(questions.filter((q) => q.lessonId === lesson.id).length, 5, lesson.id);
  }
  for (const q of questions) {
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4);
    assert.ok(q.explanation.length > 20);
  }
});

test("real scoring obeys the planned 70% practice threshold (28 of 40)", () => {
  const qs = practice.PRACTICE_QUESTIONS;
  const answerFor = (correctCount) => Object.fromEntries(qs.map((q, i) =>
    [q.id, i < correctCount ? q.correctIndex : (q.correctIndex + 1) % 4]));
  const all = practice.scorePractice(answerFor(40));
  assert.deepEqual(all, { correct: 40, total: 40, percent: 100, passed: true });
  const boundary = practice.scorePractice(answerFor(28));
  assert.equal(boundary.correct, 28);
  assert.equal(boundary.percent, 70);
  assert.equal(boundary.passed, true);
  assert.equal(practice.scorePractice(answerFor(27)).passed, false);
  assert.equal(practice.scorePractice({}).passed, false);
});

test("server preview gate fails closed and uses signed, expiring, HTTP-only sessions", () => {
  const auth = loadTs("lib/course/preview-auth.ts", { "node:crypto": crypto });
  const previous = {
    FIRSTCERT_COURSE_PREVIEW_ENABLED: process.env.FIRSTCERT_COURSE_PREVIEW_ENABLED,
    FIRSTCERT_COURSE_PREVIEW_PASSWORD: process.env.FIRSTCERT_COURSE_PREVIEW_PASSWORD,
    FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET: process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET,
  };
  try {
    process.env.FIRSTCERT_COURSE_PREVIEW_ENABLED = "false";
    process.env.FIRSTCERT_COURSE_PREVIEW_PASSWORD = "a-long-test-password";
    process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET = "a-test-secret-more-than-thirty-two-characters";
    assert.equal(auth.coursePreviewReady(), false);
    assert.equal(auth.validPreviewSession("invalid"), false);
    process.env.FIRSTCERT_COURSE_PREVIEW_ENABLED = "true";
    assert.equal(auth.coursePreviewReady(), true);
    assert.equal(auth.validPreviewPassword("wrong"), false);
    assert.equal(auth.validPreviewPassword("a-long-test-password"), true);
    const token = auth.createPreviewSession();
    assert.equal(auth.validPreviewSession(token), true);
    assert.equal(auth.validPreviewSession(token.slice(0, -1) + (token.at(-1) === "a" ? "b" : "a")), false);
    assert.equal(auth.validPreviewSession("0000000000000." + "0".repeat(64)), false);
    process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET = "another-test-secret-longer-than-32-characters";
    assert.equal(auth.validPreviewSession(token), false);
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
  assert.match(text("app/course-preview/page.tsx"), /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  const route = text("app/api/course-preview/session/route.ts");
  assert.match(route, /httpOnly: true/);
  assert.match(route, /sameSite: "strict"/);
  assert.match(route, /sameOriginRequest\(request\)/);
  assert.match(route, /createPreviewSession\(\)/);
  assert.match(route, /return response\("Not found\.", 404\)/);
});

test("the studio does not issue regulated certificates, accept money or send rosters", () => {
  const player = text("app/course-preview/CoursePlayer.tsx");
  const page = text("app/course-preview/page.tsx");
  const auth = text("lib/course/preview-auth.ts");
  const doc = text("docs/COURSE-STUDIO.md");
  assert.match(player, /Locally saved on this device only/);
  assert.match(player, /No official completion credit is awarded/);
  assert.match(player, /MAX_PRACTICE_ATTEMPTS = 2/);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(auth, /FIRSTCERT_COURSE_PREVIEW_ENABLED === "true"/);
  assert.match(doc, /five hours of classroom instruction/);
  assert.match(doc, /three and one-half hours/);
  assert.doesNotMatch(player, /api\/enrollment|api\/payments|api\/tabc|stripe\.com|issueCertificate\(/i);
});

test("every lesson has a fully allocated instructor run-of-show totaling 230 draft minutes", () => {
  assert.equal(agenda.INSTRUCTOR_AGENDA.length, 8);
  assert.equal(agenda.TOTAL_AGENDA_MINUTES, 230);
  assert.equal(agenda.checkAgendaAlignment(), true);
  assert.equal(new Set(agenda.INSTRUCTOR_AGENDA.map((a) => a.lessonId)).size, 8);
  for (const unit of agenda.INSTRUCTOR_AGENDA) {
    assert.ok(unit.segments.length >= 4);
    for (const segment of unit.segments) {
      assert.ok(Number.isInteger(segment.minutes) && segment.minutes > 0);
      assert.ok(segment.instructorActions.length > 40);
      assert.ok(segment.learnerActions.length > 20);
    }
  }
});

test("instructor manual stays session-gated, printable and explicitly non-credit", () => {
  const manual = text("app/course-preview/manual/page.tsx");
  const print = text("app/course-preview/manual/PrintWorkbookButton.tsx");
  const player = text("app/course-preview/CoursePlayer.tsx");
  assert.match(manual, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(manual, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(manual, /NOT TABC APPROVED/);
  assert.match(manual, /INSTRUCTOR_AGENDA\.find/);
  assert.match(manual, /PRACTICE_QUESTIONS\.map/);
  assert.match(manual, /COMPETENCY_PROBES\.map/);
  assert.match(manual, /id="manual-skills"/);
  assert.match(manual, /do not record real students/);
  assert.match(print, /window\.print\(\)/);
  assert.match(player, /href="\/course-preview\/manual"/);
});
