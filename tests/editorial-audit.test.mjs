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
const competency = load("lib/course/competency-probes.ts");
const evidence = load("lib/course/practice-evidence.ts");
const quality = load("lib/course/practice-question-quality.ts");
const auditLib = load("lib/course/editorial-audit.ts", {
  "./curriculum": curriculum,
  "./instructor-agenda": agenda,
  "./practice-exam": practice,
  "./lesson-checks": checks,
  "./facilitator-guides": guides,
  "./decision-lab": lab,
  "./competency-probes": competency,
  "./practice-evidence": evidence,
  "./practice-question-quality": quality,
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
  assert.equal(audit.metrics.teachingSectionCount, 44);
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

test("14 proposed skills link to real lesson topics and practice questions", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.equal(audit.competencyAudit.length, 14);
  assert.equal(audit.metrics.competencyCount, 14);
  assert.equal(audit.metrics.practiceQuestionsWithoutCompetencyLink, 0);
  assert.deepEqual(audit.unlinkedQuestionIds, []);
  assert.deepEqual(audit.structuralAlerts, []);
  assert.deepEqual(audit.competencyAudit.map(c => c.topicId),
    auditLib.EDITORIAL_TOPICS.map(t => t.id));
  const actualIds = new Set(practice.PRACTICE_QUESTIONS.map(q => q.id));
  for (const item of audit.competencyAudit) {
    assert.ok(item.topic && item.observableSkill.length > 25);
    assert.ok(item.reviewerPrompt.length > 40);
    assert.equal(item.rubric.length, 3);
    assert.ok(item.rubric.every(c => c.trim().length >= 15));
    assert.equal(item.assessedByAuthority, false);
    assert.equal(item.observedLearnerPerformance, false);
    assert.equal(item.questionLinkIsValidation, false);
    for (const q of item.questionLinks) {
      assert.equal(q.found, true);
      assert.ok(actualIds.has(q.id));
      assert.ok(q.lessonId && q.prompt);
    }
  }
});

test("all 14 targeted draft competency topics now have at least two question links", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.equal(audit.metrics.competenciesWithMultipleQuizLinks, 14);
  assert.equal(audit.metrics.competenciesNeedingQuestionReview, 0);
  assert.deepEqual(audit.coverageGaps, []);
  assert.deepEqual(audit.unlinkedQuestionIds, []);
  assert.equal(audit.metrics.practiceQuestionsWithoutCompetencyLink, 0);
  assert.ok(audit.competencyAudit.every(p => p.status === "linked"));
  // Question association is a teaching-content index, not an assessment validation.
  assert.ok(audit.competencyAudit.every(p =>
    !p.assessedByAuthority && !p.observedLearnerPerformance && !p.questionLinkIsValidation));
  const expectedLinks = {
    "alcohol-brain": ["B04", "I01"],
    "drug-interactions": ["I03", "I05"],
    "instructor-model": ["T04", "S05"],
    "safe-departure": ["B05", "F05"],
  };
  for (const [topicId, ids] of Object.entries(expectedLinks)) {
    const topic = audit.competencyAudit.find(p => p.topicId === topicId);
    assert.ok(topic);
    assert.deepEqual(topic.questionLinks.map(q => q.id), ids);
    assert.ok(topic.questionLinks.every(q => q.found));
  }
});

test("practice draft improves key distribution while retaining independent review boundary", () => {
  const audit = auditLib.courseEditorialAudit();
  const q = audit.questionQuality;
  assert.equal(q.totalQuestions, 40);
  assert.equal(q.revisedQuestionCount, 15);
  assert.equal(q.unchangedQuestionCount, 25);
  assert.deepEqual(q.keyPositionCounts, [10, 10, 10, 10]);
  assert.deepEqual(q.structuralProblems, []);
  assert.deepEqual(audit.structuralAlerts, []);
  assert.equal(q.expertItemReviewCompleted, false);
  assert.equal(q.independentlyValidated, false);
  assert.equal(q.scoringChanged, false);
  assert.equal(audit.regulatoryApproval, false);
  assert.equal(audit.distractorRevisionDate, "2026-11-16");
  assert.equal(q.revisions.length, 15);
  for (const row of q.revisions) {
    assert.ok(row.prompt && row.originalProblem.length > 35);
    assert.ok(row.intendedImprovement.length > 35);
    assert.doesNotMatch(JSON.stringify(row), /"correctIndex"|"options"|"explanation"/);
  }
});

test("all 40 noncredit questions map to valid source records without exposing answers", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.equal(audit.metrics.practiceQuestionCount, 40);
  assert.equal(audit.metrics.questionEvidenceMapped, 40);
  assert.equal(audit.questionEvidence.length, 40);
  assert.equal(audit.metrics.questionEvidenceSources, 12);
  assert.equal(audit.sourceReviewDate, "2026-11-16");
  assert.deepEqual(audit.structuralAlerts, []);
  assert.deepEqual(audit.questionEvidence.map(q => q.questionId),
    practice.PRACTICE_QUESTIONS.map(q => q.id));
  const safeHosts = new Set(["www.tn.gov", "tabcsupport.tn.gov",
    "publications.tnsosfiles.com", "www.niaaa.nih.gov", "www.cdc.gov"]);
  for (const source of evidence.QUESTION_SOURCE_CATALOG) {
    assert.ok(safeHosts.has(new URL(source.url).hostname), source.id);
  }
  for (const item of audit.questionEvidence) {
    assert.ok(item.mapped, item.questionId);
    assert.ok(item.sources.length > 0, item.questionId);
    assert.ok(item.editorialNote.length >= 32, item.questionId);
    assert.ok(item.sources.every(source => source.found && source.url.startsWith("https://")));
    assert.equal(item.editorialOnly, true);
    assert.equal(item.validatedExamQuestion, false);
    assert.equal(item.stateApproved, false);
    assert.doesNotMatch(JSON.stringify(item), /"correctIndex"|"explanation"|"options"/);
  }
});

test("contradictory authority and unapproved delivery or ID assumptions remain flagged", () => {
  const audit = auditLib.courseEditorialAudit();
  assert.deepEqual(
    Object.fromEntries(audit.questionEvidenceHolds.map(q => [q.questionId, q.hold])),
    {
      D04: "venue-id-policy",
      T02: "state-source-conflict",
      T04: "written-regulator-interpretation",
      S05: "written-regulator-interpretation",
    },
  );
  assert.equal(audit.metrics.questionEvidenceHoldCount, 4);
  const validity = audit.questionEvidence.find(q => q.questionId === "T02");
  assert.ok(validity.sources.some(src => src.id === "tn-server"));
  assert.ok(validity.sources.some(src => src.id === "tn-faq"));
  assert.match(validity.editorialNote, /two years from January 2025/);
  assert.match(validity.editorialNote, /older FAQ still says five/);
  assert.equal(audit.regulatoryApproval, false);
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
  assert.match(page, /audit\.competencyAudit\.map/);
  assert.match(page, /audit\.questionEvidence\.map/);
  assert.match(page, /audit\.questionQuality\.revisions\.map/);
  assert.match(page, /Practice item-quality review/);
  assert.match(page, /Human item-quality review remains incomplete/);
  assert.match(page, /40-question source trace and editorial exceptions/);
  assert.match(page, /No answer-key exposure/);
  assert.match(page, /Skill and assessment blueprint/);
  assert.match(page, /No linked quiz questions/);
  assert.match(player, /href="\/course-preview\/audit"/);
  assert.match(worksheet, /window\.localStorage/);
  assert.match(worksheet, /URL\.createObjectURL/);
  assert.match(worksheet, /privateEditorialOnly: true/);
  assert.match(worksheet, /regulatoryApproval: false/);
  assert.match(worksheet, /Do not include real student names/);
  assert.doesNotMatch(worksheet, /fetch\(|submitRoster|issueCertificate|sendToTABC/i);
});
