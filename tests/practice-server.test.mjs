import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import test from "node:test";
import ts from "typescript";

const read = (path) => readFileSync(path, "utf8");
function load(path, imports = {}) {
  const source = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", source)(
    (name) => Object.hasOwn(imports, name) ? imports[name] : (() => { throw new Error("Unexpected import: " + name); })(),
    loaded, loaded.exports,
  );
  return loaded.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const practice = load("lib/course/practice-exam.ts", { "./curriculum": curriculum });
const sessions = load("lib/course/practice-session.ts", {
  "node:crypto": crypto,
  "./curriculum": curriculum,
});

test("signed attempt state survives a session and rejects tampering, replay and malformed grades", () => {
  const old = process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET;
  process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET = "a-long-fake-secret-for-unit-test-purposes-only";
  try {
    const session = "valid-fixture-session-A";
    const attempt = { submittedAt: new Date().toISOString(), correct: 28, total: 40, percent: 70, passed: true };
    const token = sessions.signPracticeAttempts([attempt], session);
    assert.deepEqual(sessions.readPracticeAttempts(token, session), [attempt]);
    assert.deepEqual(sessions.readPracticeAttempts(token, "other-session"), []);
    const tampered = token.slice(0, -1) + (token.endsWith("a") ? "b" : "a");
    assert.deepEqual(sessions.readPracticeAttempts(tampered, session), []);
    assert.deepEqual(sessions.readPracticeAttempts(undefined, session), []);
    assert.throws(() => sessions.signPracticeAttempts([attempt, attempt, attempt], session));
    assert.throws(() => sessions.signPracticeAttempts([{ ...attempt, percent: 90 }], session));
    assert.throws(() => sessions.signPracticeAttempts([{ ...attempt, passed: false }], session));
    assert.equal(sessions.MAX_PREVIEW_PRACTICE_ATTEMPTS, 2);
  } finally {
    if (old === undefined) delete process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET;
    else process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET = old;
  }
});

test("private grader validates every answer and uses server-owned scoring", () => {
  const route = read("app/course-preview/api/practice/route.ts");
  const player = read("app/course-preview/CoursePlayer.tsx");
  assert.match(route, /coursePreviewReady\(\)/);
  assert.match(route, /validPreviewSession\(session\)/);
  assert.match(route, /sameOriginRequest\(request\)/);
  assert.match(route, /Object\.keys\(received\)\.length !== PRACTICE_QUESTIONS\.length/);
  assert.match(route, /PRACTICE_QUESTIONS\.every/);
  assert.match(route, /scorePractice\(received as Record<string, number>\)/);
  assert.match(route, /buildPracticeReview\\(received as Record<string, number>\\)/);
  assert.match(route, /attempt, attempts: updated, review, officialCredit: false/);
  assert.doesNotMatch(player, /PRACTICE_QUESTIONS|buildPracticeReview\\(/);
  assert.match(player, /type PresentedPracticeQuestion/);
  const page = read("app/course-preview/page.tsx");
  assert.match(page, /PRACTICE_QUESTIONS\\.map/);
  assert.match(page, /\\(\\{ id, lessonId, prompt, options \\}\\)/);
  assert.doesNotMatch(page, /correctIndex|explanation/);
  assert.match(route, /signPracticeAttempts\(updated, session\)/);
  assert.match(route, /httpOnly: true/);
  assert.match(route, /sameSite: "strict"/);
  assert.match(route, /Cache-Control": "private, no-store"/);
  assert.match(route, /officialCredit: false/g);
  assert.match(player, /fetch\("\/course-preview\/api\/practice"/);
  assert.match(player, /setLatestResult\(receipt\)/);
  assert.doesNotMatch(player, /const result = scorePractice\(answers\)/);
  assert.equal(practice.PRACTICE_QUESTIONS.length, 40);
});

test("all attempts use a practice-only rubric and never create a credential", () => {
  const route = read("app/course-preview/api/practice/route.ts");
  const session = read("lib/course/practice-session.ts");
  const player = read("app/course-preview/CoursePlayer.tsx");
  assert.match(session, /Clearing cookies, reauthentication, or using another device can reset attempts/);
  assert.match(route, /return reply\(429,/);
  assert.match(route, /export async function DELETE/);
  assert.match(player, /Neither is proof of attendance/);
  assert.doesNotMatch(route, /TABC_RLPS|stripe|issueCertificate|course_completion|approved=true/i);
});
