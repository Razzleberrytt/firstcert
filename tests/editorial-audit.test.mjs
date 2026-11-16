import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const read = (path) => readFileSync(path, "utf8");
function load(path, imports = {}) {
  const compiled = ts.transpileModule(read(path), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loadedModule = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    (name) => {
      if (!Object.hasOwn(imports, name)) throw Error("Unexpected TypeScript import: " + name);
      return imports[name];
    },
    loadedModule, loadedModule.exports,
  );
  return loadedModule.exports;
}
const curriculum = load("lib/course/curriculum.ts");
const agenda = load("lib/course/instructor-agenda.ts", { "./curriculum": curriculum });
const practice = load("lib/course/practice-exam.ts", { "./curriculum": curriculum });
const checks = load("lib/course/lesson-checks.ts", { "./curriculum": curriculum });
const guides = load("lib/course/facilitator-guides.ts", { "./curriculum": curriculum });
const lab = load("lib/course/decision-lab.ts");
const auditLib = load("lib/course/editorial-audit.ts", {
  "./curriculum": curriculum,
  "./instructor-agenda": agenda,
  "./practice-exam": practice,
  "./lesson-checks": checks,
  "./facilitator-guides": guides,
  "./decision-lab": lab,
});

test("editorial audit links every proposed topic to real lesson sections without claiming state validation", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.equal(audit.version, curriculum.COURSE_VERSION);
  assert.equal(audit.regulatoryApproval, false);
  assert.equal(audit.actualInstructionMinutesVerified, false);
  assert.equal(audit.officialCompletionAvailable, false);
  assert.equal(audit.plannedMinutes, 230);
  assert.equal(audit.plannedAgendaMinutes, 230);
  assert.equal(audit.crosswalk.length, 14);
  assert.equal(audit.metrics.crosswalkMapped, 14);
  assert.equal(audit.metrics.crosswalkTotal, 14);
  assert.deepEqual(audit.structuralAlerts, []);
  for (const topic of audit.crosswalk) {
    assert.equal(topic.verifiedByAuthority, false);
    assert.equal(topic.mapped, true);
    assert.ok(topic.anchors.length > 0, topic.id);
    for (const pointer of topic.anchors) {
      assert.equal(pointer.found, true);
      assert.ok(pointer.title);
      assert.ok(pointer.sourceUrls.length > 0);
      assert.ok(pointer.sourceUrls.every(url => url.startsWith("https://")));
    }
  }
});

test("inventory is computed from actual versioned lesson and exercise collections", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.equal(audit.metrics.lessonCount, 8);
  assert.equal(audit.metrics.teachingSectionCount, 43);
  assert.equal(audit.metrics.practiceQuestionCount, 40);
  assert.equal(audit.metrics.knowledgeCheckCount, 24);
  assert.equal(audit.metrics.facilitatorRoleplays, 16);
  assert.equal(audit.metrics.decisionLabCases, 12);
  assert.ok(audit.metrics.coreWrittenWords > 1500);
  assert.equal(auditLib.countWords("  one two \n three  "), 3);
  assert.equal(auditLib.countWords("  "), 0);
  for (const row of audit.inventory) {
    const lesson = curriculum.COURSE_LESSONS.find(l => l.id === row.lessonId);
    assert.ok(lesson);
    assert.equal(row.plannedMinutes, lesson.plannedMinutes);
    assert.ok(row.coreWrittenWords >= 150, row.lessonId);
    assert.equal(row.estimatedSilentReadingMinutes, Math.round(row.coreWrittenWords / 180 * 10) / 10);
    assert.equal(row.sourceCount, lesson.sources.length);
    assert.equal(row.teachingSections, lesson.sections.length);
    assert.ok(row.agendaSegments >= 4);
    assert.equal(row.knowledgeChecks, 3);
    assert.equal(row.practiceQuestions, 5);
    assert.equal(row.facilitatorDemonstrations, 1);
    assert.equal(row.roleplays, 2);
    assert.equal(row.misconceptions, 3);
    assert.equal(row.unverifiedInstructionTime, true);
  }
});

test("all critical regulatory, exam and hosting blockers remain explicitly unresolved", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.equal(audit.blockers.length, 8);
  assert.equal(audit.blockers.every(b => b.status === "unresolved"), true);
  assert.ok(audit.blockers.some(b => b.detail.includes("five-hour")));
  assert.ok(audit.blockers.some(b => /privacy|retention/i.test(b.detail)));
  assert.ok(audit.blockers.some(b => /TABC|roster/i.test(b.detail)));
  assert.ok(audit.blockers.some(b => /exam/i.test(b.title)));
  assert.ok(audit.blockers.some(b => /duration/i.test(b.title)));
  assert.match(audit.purpose, /NOT a TABC-approved curriculum/);
});

test("editorial audit is private, noindex, and cannot be mistaken for official certification", () => {
  const page = read("app/course-preview/audit/page.tsx");
  const worksheet = read("app/course-preview/audit/EditorialReviewWorksheet.tsx");
  const player = read("app/course-preview/CoursePlayer.tsx");
  assert.match(page, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(page, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(page, /robots: \{ index: false, follow: false \}/);
  assert.match(page, /Not TABC approved/);
  assert.match(page, /audit\.crosswalk\.map/);
  assert.match(page, /audit\.blockers\.map/);
  assert.match(player, /href="\/course-preview\/audit"/);
  assert.match(worksheet, /window\.localStorage/);
  assert.match(worksheet, /URL\.createObjectURL/);
  assert.match(worksheet, /privateEditorialOnly: true/);
  assert.match(worksheet, /regulatoryApproval: false/);
  assert.match(worksheet, /Do not include real student names/);
  assert.doesNotMatch(worksheet, /fetch\(|submitRoster|issueCertificate|sendToTABC/i);
});
