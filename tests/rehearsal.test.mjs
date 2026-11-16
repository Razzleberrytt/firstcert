import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const read = path => readFileSync(path, "utf8");
function load(path, imports = {}) {
  const result = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", result)(
    name => {
      if (!Object.hasOwn(imports, name)) throw Error("Unexpected import " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const agenda = load("lib/course/instructor-agenda.ts", { "./curriculum": curriculum });
const practice = load("lib/course/rehearsal.ts", {
  "./curriculum": curriculum,
  "./instructor-agenda": agenda,
});

const rows = practice.rehearsalSegments();
const sample = (segment, seconds = 60) => ({
  segmentKey: segment.segmentKey,
  elapsedSeconds: seconds,
  recordedAt: "2026-11-15T17:00:00.000Z",
  note: "Practice took longer due to the discussion."
});

test("rehearsal maps all 38 live instructor agenda segments and 230 planned minutes", () => {
  assert.equal(rows.length, 38);
  assert.equal(new Set(rows.map(x => x.segmentKey)).size, 38);
  assert.equal(rows.reduce((sum, row) => sum + row.minutes, 0), 230);
  assert.deepEqual(rows.map(x => x.lessonId).filter((x,i,arr) => i === 0 || x !== arr[i-1]),
    curriculum.COURSE_LESSONS.map(x => x.id));
  assert.ok(rows.every(row =>
    row.instructorActions.length > 40 &&
    row.learnerActions.length > 20 &&
    row.lessonTitle.length > 8));
});

test("rehearsal recorder rejects invalid, unknown, oversized or duplicate results", () => {
  assert.deepEqual(practice.normalizeRehearsalRecords([]), []);
  assert.deepEqual(practice.normalizeRehearsalRecords([sample(rows[0])]), [sample(rows[0])]);
  assert.throws(() => practice.normalizeRehearsalRecords({}), /Invalid/);
  assert.throws(() => practice.normalizeRehearsalRecords([sample(rows[0]), sample(rows[0])]), /duplicate/);
  assert.throws(() => practice.normalizeRehearsalRecords([{...sample(rows[0]), segmentKey:"other-lesson:0"}]), /unknown/);
  assert.throws(() => practice.normalizeRehearsalRecords([sample(rows[0], 0)]), /Invalid/);
  assert.throws(() => practice.normalizeRehearsalRecords([sample(rows[0], -5)]), /Invalid/);
  assert.throws(() => practice.normalizeRehearsalRecords([sample(rows[0], 28801)]), /Invalid/);
  assert.throws(() => practice.normalizeRehearsalRecords([sample(rows[0], 11.5)]), /Invalid/);
  assert.throws(() => practice.normalizeRehearsalRecords([{...sample(rows[0]), note:"x".repeat(1001)}]), /Invalid/);
  assert.throws(() => practice.normalizeRehearsalRecords([{...sample(rows[0]), recordedAt:"not-a-date"}]), /Invalid/);
});

test("partial rehearsals compare only recorded segments, not all planned minutes", () => {
  const empty = practice.rehearsalSummary([]);
  assert.equal(empty.totalPlannedMinutes, 230);
  assert.equal(empty.recordedSegments, 0);
  assert.equal(empty.recordedMinutes, 0);
  assert.equal(empty.varianceForRecordedMinutes, 0);
  assert.equal(empty.complete, false);
  assert.equal(empty.actualTrainingMinutesVerified, false);
  assert.equal(empty.regulatoryApproval, false);
  const one = practice.rehearsalSummary([sample(rows[0], 300)]);
  assert.equal(one.recordedSegments, 1);
  assert.equal(one.plannedForRecordedMinutes, rows[0].minutes);
  assert.equal(one.recordedMinutes, 5);
  assert.equal(one.varianceForRecordedMinutes, 0);
  assert.equal(one.segments.length, 1);
  const over = practice.rehearsalSummary([sample(rows[0], 420)]);
  assert.equal(over.varianceForRecordedMinutes, 2);
  const done = practice.rehearsalSummary(rows.map(row => sample(row, row.minutes * 60)));
  assert.equal(done.complete, true);
  assert.equal(done.recordedSegments, 38);
  assert.equal(done.recordedMinutes, 230);
  assert.equal(done.actualTrainingMinutesVerified, false);
});

test("facilitator rehearsal is session protected, never a regulated attendance endpoint", () => {
  const route = read("app/course-preview/rehearsal/page.tsx");
  const view = read("app/course-preview/rehearsal/RehearsalSession.tsx");
  const player = read("app/course-preview/CoursePlayer.tsx");
  assert.match(route, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(route, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(route, /robots: \{ index: false, follow: false \}/);
  assert.match(view, /facilitator rehearsal timer/i);
  assert.match(view, /attendanceVerified: false/);
  assert.match(view, /regulatoryApproval: false/);
  assert.match(view, /window\.localStorage/);
  assert.match(view, /window\.setInterval/);
  assert.match(view, /pause the timer whenever/i);
  assert.match(player, /href="\/course-preview\/rehearsal"/);
  assert.doesNotMatch(view, /fetch\(|issueCertificate|submitRoster|grantCredit|verifyAttendance/i);
});
