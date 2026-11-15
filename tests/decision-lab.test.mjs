import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function loadTypeScript(path) {
  const output = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("module", "exports", output)(loaded, loaded.exports);
  return loaded.exports;
}

const catalog = loadTypeScript("lib/course/decision-lab.ts");
const lessons = loadTypeScript("lib/course/curriculum.ts");
const text = (path) => readFileSync(path, "utf8");

test("decision lab contains 12 unique realistic cases and 24 two-stage choices", () => {
  assert.equal(catalog.COURSE_SCENARIOS.length, 12);
  assert.equal(catalog.SCENARIO_DECISION_COUNT, 24);
  const knownIds = new Set(lessons.COURSE_LESSONS.map((l) => l.id));
  assert.equal(new Set(catalog.COURSE_SCENARIOS.map((s) => s.id)).size, 12);
  for (const s of catalog.COURSE_SCENARIOS) {
    assert.ok(knownIds.has(s.lessonId), s.id);
    assert.ok(s.title.length >= 12);
    assert.ok(s.setup.length >= 70);
    assert.ok(s.takeaway.length >= 35);
    assert.equal(s.decisions.length, 2);
    assert.ok(s.sources.length >= 1 && s.sources.every((url) => url.startsWith("https://")));
    for (const decision of s.decisions) {
      assert.equal(decision.choices.length, 3);
      assert.ok(Number.isInteger(decision.correctIndex));
      assert.ok(decision.correctIndex >= 0 && decision.correctIndex <= 2);
      assert.ok(decision.prompt.length >= 20);
      for (const c of decision.choices) {
        assert.ok(c.label.length >= 15 && c.feedback.length >= 30);
      }
      assert.equal(new Set(decision.choices.map((c) => c.label)).size, 3);
    }
  }
});

test("choices grade deterministically and explain both best and less safe decisions", () => {
  for (const s of catalog.COURSE_SCENARIOS) {
    for (const decision of s.decisions) {
      const correct = catalog.gradeScenarioChoice(decision, decision.correctIndex);
      assert.equal(correct.correct, true);
      assert.equal(correct.recommended, decision.choices[decision.correctIndex].label);
      for (const index of [0, 1, 2]) {
        const actual = catalog.gradeScenarioChoice(decision, index);
        assert.equal(actual.correct, index === decision.correctIndex);
        assert.equal(actual.explanation, decision.choices[index].feedback);
      }
      assert.throws(() => catalog.gradeScenarioChoice(decision, -1), RangeError);
      assert.throws(() => catalog.gradeScenarioChoice(decision, 3), RangeError);
      assert.throws(() => catalog.gradeScenarioChoice(decision, 1.5), RangeError);
    }
  }
});

test("lab requires signed preview cookie and cannot be public or credit-bearing", () => {
  const route = text("app/course-preview/lab/page.tsx");
  const app = text("app/course-preview/lab/DecisionLab.tsx");
  const player = text("app/course-preview/CoursePlayer.tsx");
  assert.match(route, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(route, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(route, /robots: \{ index: false, follow: false \}/);
  assert.match(app, /gradeScenarioChoice\(/);
  assert.match(app, /No training credit|no state credit/i);
  assert.match(app, /window\.localStorage/);
  assert.match(player, /href="\/course-preview\/lab"/);
  assert.doesNotMatch(app, /issueCertificate\(|stripe\.com|api\/tabc|sendRoster\(/i);
});
