import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function load(path, imports = {}) {
  const source = readFileSync(path, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    name => {
      if (!Object.hasOwn(imports, name)) throw Error("Unexpected import: " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}
const course = load("lib/course/curriculum.ts");
const bank = load("lib/course/practice-exam.ts", { "./curriculum": course });
const probes = load("lib/course/competency-probes.ts");

const changes = [
  ["B04", "bac", "alcohol-brain", "attention", "https://www.niaaa.nih.gov/publications/alcohol-and-brain-overview"],
  ["I05", "impairment", "drug-interactions", "medication", "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/harmful-interactions-mixing-alcohol-with-medicines"],
  ["F05", "refusal", "safe-departure", "drive", "https://www.cdc.gov/impaired-driving/what-you-can-do/"],
  ["S05", "scenarios", "instructor-model", "instructor presence", "https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf"],
];

test("reworked questions cover real decision scenarios and have applicable source anchors", () => {
  for (const [id, lessonId, topicId, text, sourceUrl] of changes) {
    const q = bank.PRACTICE_QUESTIONS.find(q => q.id === id);
    const lesson = course.COURSE_LESSONS.find(l => l.id === lessonId);
    const probe = probes.COMPETENCY_PROBES.find(p => p.topicId === topicId);
    assert.ok(q && lesson && probe, id);
    assert.equal(q.lessonId, lessonId);
    assert.equal(q.options.length, 4);
    assert.match((q.prompt + " " + q.options.join(" ") + " " + q.explanation).toLowerCase(), new RegExp(text));
    assert.ok(q.explanation.length > 50);
    assert.ok(q.options[q.correctIndex].length > 25);
    assert.ok(probe.practiceQuestionIds.includes(id), id + " lacks its intended topic association");
    // Scenario lesson cites the state rule, while the actual instructor-model
    // provision is discussed in the separate Tennessee-specific lesson.
    const sourceLesson = id === "S05"
      ? course.COURSE_LESSONS.find(l => l.id === "tennessee")
      : lesson;
    assert.ok(sourceLesson.sources.includes(sourceUrl), id + " missing authority");
  }
});

test("40-item noncredit practice bank and 28-of-40 benchmark are unchanged", () => {
  assert.equal(bank.PRACTICE_QUESTIONS.length, 40);
  assert.equal(bank.PRACTICE_QUESTION_COUNT, 40);
  assert.equal(bank.PRACTICE_PASS_PERCENT, 70);
  assert.equal(new Set(bank.PRACTICE_QUESTIONS.map(q => q.id)).size, 40);
  for (const lesson of course.COURSE_LESSONS) {
    assert.equal(bank.PRACTICE_QUESTIONS.filter(q => q.lessonId === lesson.id).length, 5);
  }
  const answers = Object.fromEntries(bank.PRACTICE_QUESTIONS.map((q,i) => [
    q.id, i < 28 ? q.correctIndex : (q.correctIndex + 1) % 4,
  ]));
  assert.deepEqual(bank.scorePractice(answers), { correct: 28, total: 40, percent: 70, passed: true });
});

test("all fourteen editorial competencies have multiple valid linked questions", () => {
  const questions = new Set(bank.PRACTICE_QUESTIONS.map(q => q.id));
  const refs = new Set();
  assert.equal(probes.COMPETENCY_PROBES.length, 14);
  for (const probe of probes.COMPETENCY_PROBES) {
    assert.ok(probe.practiceQuestionIds.length >= 2, probe.topicId);
    for (const id of probe.practiceQuestionIds) {
      assert.ok(questions.has(id), probe.topicId + ": " + id);
      refs.add(id);
    }
  }
  assert.deepEqual([...questions].filter(id => !refs.has(id)), []);
});

test("updated teaching is specific and retains explicit pre-approval boundaries", () => {
  const lesson = id => course.COURSE_LESSONS.find(l => l.id === id);
  assert.match(lesson("bac").sections.find(s => s.heading === "Ethanol and the nervous system").body,
    /decision-making can change/);
  assert.match(lesson("impairment").sections.find(s => s.heading === "Combining substances").body,
    /Servers should not ask for diagnoses/);
  assert.match(lesson("refusal").sections.find(s => s.heading === "Safe departure").body,
    /rideshare, taxi/);
  const legal = lesson("tennessee").sections.find(s => s.heading === "Duration conflict: disclose and seek a decision in the application").body;
  assert.match(legal, /fully self-paced online course/);
  assert.match(legal, /five hours of classroom instruction/);
  assert.match(legal, /three and one-half hours/);
  const review = readFileSync("docs/SOURCE-REVIEW-2026-11-16.md", "utf8");
  for (const id of changes.map(([id]) => id)) assert.ok(review.includes(id));
  assert.match(review, /No FirstCert state credit/);
  assert.match(readFileSync("docs/COURSE-STUDIO.md", "utf8"), /All 14 skills now have at least two/);
});
