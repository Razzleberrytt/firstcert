import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const read = (file) => readFileSync(file, "utf8");
function load(path, imports = {}) {
  const transpiled = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", transpiled)(
    (name) => {
      if (!Object.hasOwn(imports, name)) throw Error("Unexpected import: " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const guides = load("lib/course/facilitator-guides.ts", { "./curriculum": curriculum });

test("eight lessons each have original guided demonstration, two roleplays and three myth corrections", () => {
  assert.equal(guides.FACILITATOR_GUIDES.length, 8);
  assert.equal(guides.ROLEPLAY_COUNT, 16);
  assert.equal(guides.MISCONCEPTION_COUNT, 24);
  assert.equal(guides.checkFacilitatorCoverage(), true);
  assert.equal(new Set(guides.FACILITATOR_GUIDES.map((g) => g.lessonId)).size, 8);
  for (const guide of guides.FACILITATOR_GUIDES) {
    assert.ok(guide.warmup.length >= 70, guide.lessonId);
    assert.ok(guide.demonstration.title.length >= 15, guide.lessonId);
    assert.ok(guide.demonstration.setup.length >= 75, guide.lessonId);
    assert.equal(guide.demonstration.steps.length, 3);
    assert.ok(guide.demonstration.steps.every((s) => s.length >= 70), guide.lessonId);
    assert.ok(guide.demonstration.debrief.length >= 65);
    assert.equal(guide.roleplays.length, 2);
    assert.equal(guide.misconceptions.length, 3);
    assert.equal(new Set(guide.roleplays.map((p) => p.title)).size, 2);
    for (const role of guide.roleplays) {
      assert.equal(role.roles.length, 2);
      assert.ok(role.roles.every((r) => r.length >= 5));
      assert.ok(role.scene.length >= 75, guide.lessonId + ": " + role.title);
      assert.ok(role.opening.length >= 35);
      assert.ok(role.escalation.length >= 60);
      assert.ok(role.modelResponse.length >= 100);
      assert.equal(role.debriefQuestions.length, 2);
      assert.ok(role.debriefQuestions.every((q) => q.length >= 45));
    }
    for (const myth of guide.misconceptions) {
      assert.ok(myth.claim.length >= 40);
      assert.ok(myth.correction.length >= 75);
    }
  }
});

test("all guided workbooks are attached to lesson UI and protected printable manual", () => {
  const player = read("app/course-preview/CoursePlayer.tsx");
  const manual = read("app/course-preview/manual/page.tsx");
  const ui = read("app/course-preview/LessonPracticeWorkbook.tsx");
  assert.match(player, /<LessonPracticeWorkbook key=\{activeLesson\.id\} lessonId=\{activeLesson\.id\} \/>/);
  assert.match(manual, /FACILITATOR_GUIDES\.find/);
  assert.match(manual, /guide\?\.roleplays\.map/);
  assert.match(manual, /guide\?\.misconceptions\.map/);
  assert.match(manual, /guide\?\.demonstration\.steps\.map/);
  assert.match(ui, /roleplay\.debriefQuestions\.map/);
  assert.match(ui, /maxLength=\{2000\}/);
  assert.match(ui, /never leave this browser session/);
  assert.match(ui, /no verified instructor supervision/i);
  assert.doesNotMatch(ui, /fetch\(|localStorage|submitRoster|issueCertificate|trainingMinutesEarned|regulatoryCredit/i);
});

test("editorial workbook is not silently added to planned hours or regulatory pass criteria", () => {
  const lesson = read("lib/course/curriculum.ts");
  const agenda = read("lib/course/instructor-agenda.ts");
  const workbook = read("lib/course/facilitator-guides.ts");
  assert.match(workbook, /NOT proof of real delivery time/);
  assert.match(lesson, /plannedMinutes.*NOT verified|plannedMinutes" is NOT verified/s);
  assert.match(agenda, /NOT evidence of real instructor/);
  assert.doesNotMatch(workbook, /verifiedCompletion|certifiedCourse|TABC_approved/i);
});
