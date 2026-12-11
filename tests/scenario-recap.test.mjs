import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const js = ts.transpileModule(readFileSync(new URL("../lib/course/decision-lab.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const m = { exports: {} };
new Function("module", "exports", js)(m, m.exports);
const { COURSE_SCENARIOS, summarizeScenario } = m.exports;

test("all 108 two-decision response combinations produce accurate formative recaps", () => {
  let combinations = 0;
  for (const scenario of COURSE_SCENARIOS) {
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) {
        const selections = [a, b];
        const recap = summarizeScenario(scenario, selections);
        assert.equal(recap.total, 2);
        assert.equal(recap.correct, selections.filter((value, index) => value === scenario.decisions[index].correctIndex).length);
        for (const [index, item] of recap.decisions.entries()) {
          const decision = scenario.decisions[index];
          assert.equal(item.prompt, decision.prompt);
          assert.equal(item.selected, decision.choices[selections[index]].label);
          assert.equal(item.correct, selections[index] === decision.correctIndex);
          assert.equal(item.explanation, decision.choices[selections[index]].feedback);
          assert.equal(item.recommended, decision.choices[decision.correctIndex].label);
        }
        combinations++;
      }
    }
    for (const invalid of [[], [0], [0, 1, 2], [-1, 0], [0, 3], [0, 1.5]]) {
      assert.throws(() => summarizeScenario(scenario, invalid), RangeError);
    }
  }
  assert.equal(combinations, 108);
});

test("recap remains local, includes missed-choice coaching and resets on retry", () => {
  const ui = readFileSync(new URL("../app/course-preview/lab/DecisionLab.tsx", import.meta.url), "utf8");
  assert.match(ui, /finished \? summarizeScenario\(scenario, selections\) : null/);
  assert.match(ui, /setSelections\(\[\]\)/);
  assert.match(ui, /Your choice:/);
  assert.match(ui, /Try instead:/);
  assert.match(ui, /recapHeading.current\?\.focus\(\)/);
  assert.doesNotMatch(ui, /fetch\(/);
});
