import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

function load(path) {
  const js = ts.transpileModule(readFileSync(new URL("../" + path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const m = { exports: {} };
  new Function("module", "exports", js)(m, m.exports);
  return m.exports;
}

test("every private scenario has distinct practical response, handoff and reflection", () => {
  const { COURSE_SCENARIOS } = load("lib/course/decision-lab.ts");
  const { SCENARIO_CONVERSATIONS } = load("lib/course/scenario-conversations.ts");
  assert.equal(COURSE_SCENARIOS.length, 12);
  assert.deepEqual(Object.keys(SCENARIO_CONVERSATIONS).sort(), COURSE_SCENARIOS.map(s => s.id).sort());
  for (const field of ["say", "handoff", "reflection"]) {
    const values = Object.values(SCENARIO_CONVERSATIONS).map(item => item[field]);
    assert.ok(values.every(value => typeof value === "string" && value.trim().length > 25));
    assert.equal(new Set(values).size, COURSE_SCENARIOS.length);
  }
  assert.match(SCENARIO_CONVERSATIONS.overdose.say, /911/);
  assert.match(SCENARIO_CONVERSATIONS["reporting-distinction"].say, /don't yet have confirmation/);
  const ui = readFileSync(new URL("../app/course-preview/lab/DecisionLab.tsx", import.meta.url), "utf8");
  assert.match(ui, /Put the decision into words/);
  assert.match(ui, /SCENARIO_CONVERSATIONS\[scenario.id\]\.handoff/);
});
