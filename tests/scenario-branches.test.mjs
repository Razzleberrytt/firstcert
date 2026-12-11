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
const { COURSE_SCENARIOS, summarizeScenario } = load("lib/course/decision-lab.ts");
const { SCENARIO_BRANCHES, resolveScenarioBranch } = load("lib/course/scenario-branches.ts");

test("three cases branch on every first selection and recap the actual second decision", () => {
  assert.deepEqual(Object.keys(SCENARIO_BRANCHES).sort(),
    ["arrival-after-drinking", "digital-id", "shift-handoff"]);
  let paths = 0;
  for (const base of COURSE_SCENARIOS) {
    const initial = resolveScenarioBranch(base, undefined);
    assert.equal(initial.scenario, base);
    assert.equal(initial.consequence, null);
    if (!SCENARIO_BRANCHES[base.id]) {
      assert.equal(resolveScenarioBranch(base, 1).scenario, base);
      continue;
    }
    const consequences = new Set();
    const prompts = new Set();
    for (let first = 0; first < 3; first++) {
      const { scenario, consequence } = resolveScenarioBranch(base, first);
      assert.equal(scenario.id, base.id);
      assert.equal(scenario.decisions[0], base.decisions[0]);
      assert.equal(scenario.sources, base.sources);
      assert.ok(consequence.length > 20);
      consequences.add(consequence);
      const second = scenario.decisions[1];
      prompts.add(second.prompt);
      assert.equal(second.choices.length, 3);
      assert.ok(second.choices.every(c => c.label && c.feedback));
      for (let choice = 0; choice < 3; choice++) {
        const recap = summarizeScenario(scenario, [first, choice]);
        assert.equal(recap.decisions[1].prompt, second.prompt);
        assert.equal(recap.decisions[1].selected, second.choices[choice].label);
        assert.equal(recap.correct, Number(first === base.decisions[0].correctIndex) + Number(choice === second.correctIndex));
        paths++;
      }
    }
    assert.equal(consequences.size, 3);
    assert.equal(prompts.size, 3);
    for (const invalid of [-1, 3, 0.5, NaN]) assert.throws(() => resolveScenarioBranch(base, invalid), RangeError);
  }
  assert.equal(paths, 27);
});

test("branching view uses the recorded selection and displays consequence after decision one", () => {
  const ui = readFileSync(new URL("../app/course-preview/lab/DecisionLab.tsx", import.meta.url), "utf8");
  assert.match(ui, /resolveScenarioBranch\(COURSE_SCENARIOS\[active\], selections\[0\]\)/);
  assert.match(ui, /step === 1 && consequence/);
  assert.match(ui, /What happens next/);
  assert.match(ui, /finished \? summarizeScenario\(scenario, selections\) : null/);
});
