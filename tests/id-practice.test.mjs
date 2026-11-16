import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";

function load(path) {
  const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("module", "exports", compiled)(loaded, loaded.exports);
  return loaded.exports;
}
const sim = load("lib/course/id-practice.ts");

test("twelve unique wholly fictional cases cover age, document, group, impairment and handoff decisions", () => {
  const cases = sim.ID_PRACTICE_CASES;
  assert.equal(cases.length, 12);
  assert.equal(new Set(cases.map(c => c.id)).size, 12);
  assert.equal(sim.ID_LAB_DATE, "2026-11-15");
  const types = new Set(cases.map(c => c.type));
  for (const needed of ["age-calculation", "expiration", "document-format", "identity-match", "tampering", "third-party", "impairment", "missing-document", "team-handoff"]) {
    assert.equal(types.has(needed), true, needed);
  }
  for (const item of cases) {
    assert.ok(item.title.length >= 14, item.id);
    assert.ok(item.scene.length >= 65, item.id);
    assert.equal(item.choices.length, 3);
    assert.equal(item.feedback.length, 3);
    assert.equal(new Set(item.choices).size, 3);
    assert.ok([0,1,2].includes(item.preferred));
    assert.ok(item.choices.every(choice => choice.length >= 36));
    assert.ok(item.feedback.every(explanation => explanation.length >= 55));
    assert.ok(item.takeaway.length >= 55);
    if (item.doc) {
      assert.match(item.doc.holder, /SAMPLE/);
      assert.match(item.doc.birthDate, /^\d{4}-\d\d-\d\d$/);
      assert.match(item.doc.expirationDate, /^\d{4}-\d\d-\d\d$/);
    }
    for (let choice=0;choice<3;choice++) {
      const graded = sim.gradeIdPracticeChoice(item,choice);
      assert.equal(graded.correct, choice===item.preferred);
      assert.equal(graded.selectedFeedback, item.feedback[choice]);
      assert.equal(graded.preferredResponse, item.choices[item.preferred]);
      assert.equal(graded.noOfficialCredit, true);
    }
    assert.throws(() => sim.gradeIdPracticeChoice(item,-1), /Invalid/);
    assert.throws(() => sim.gradeIdPracticeChoice(item,3), /Invalid/);
    assert.throws(() => sim.gradeIdPracticeChoice(item,1.5), /Invalid/);
  }
});

test("date arithmetic respects month/day cutoffs rather than rounding by year", () => {
  assert.equal(sim.ageOnDate("2005-11-15","2026-11-15"),21);
  assert.equal(sim.ageOnDate("2005-11-16","2026-11-15"),20);
  assert.equal(sim.ageOnDate("2006-05-30","2026-11-15"),20);
  assert.equal(sim.ageOnDate("2002-02-14","2026-11-15"),24);
  assert.equal(sim.expiredBeforeDate("2026-09-30","2026-11-15"),true);
  assert.equal(sim.expiredBeforeDate("2026-11-15","2026-11-15"),false);
  assert.equal(sim.expiredBeforeDate("2026-11-16","2026-11-15"),false);
  for (const date of ["2026-02-30","2026-13-01","not-a-date","2025-00-01"]) {
    assert.throws(() => sim.ageOnDate(date,"2026-11-15"), /Invalid|Expected/);
  }
  assert.throws(() => sim.ageOnDate("2030-01-01","2026-11-15"), /Birthdate/);
});

test("private visual ID lab is not an authentic credential template or state training record", () => {
  const page = readFileSync("app/course-preview/id-lab/page.tsx","utf8");
  const ui = readFileSync("app/course-preview/id-lab/IdPracticeLab.tsx","utf8");
  const model = readFileSync("lib/course/id-practice.ts","utf8");
  const manual = readFileSync("app/course-preview/manual/page.tsx","utf8");
  const player = readFileSync("app/course-preview/CoursePlayer.tsx","utf8");
  const http = readFileSync("scripts/course-http-smoke.mjs","utf8");
  assert.match(page, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(page, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(ui, /TRAINING ONLY — NOT GOVERNMENT ID/);
  assert.match(ui, /FICTIONAL TRAINING SAMPLE — NOT ID/);
  assert.match(ui, /Never submit real identification/);
  assert.match(ui, /window\.localStorage/);
  assert.match(ui, /no state-recognized attendance|not a passing score or verified competence/);
  assert.match(manual, /ID_PRACTICE_CASES\.map/);
  assert.match(player, /href="\/course-preview\/id-lab"/);
  assert.match(http, /"\/course-preview\/id-lab"/);
  assert.match(model, /not Tennessee-approved ID examples/);
  assert.doesNotMatch(ui, /fetch\(|issueCertificate|uploadPhoto|OCR|navigator\.mediaDevices|submitRoster/);
  assert.doesNotMatch(model, /state ID seal|state-issued likeness|REAL ID hologram/);
});
