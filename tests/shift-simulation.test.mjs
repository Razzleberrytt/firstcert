import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const js = ts.transpileModule(readFileSync(new URL("../lib/course/shift-simulation.ts", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const m = { exports: {} };
new Function("module", "exports", js)(m, m.exports);
const { SHIFT_START, SHIFT_NODES, replayShift } = m.exports;

test("every one of the 81 complete shift paths terminates after four distinct decisions", () => {
  assert.equal(replayShift([]).nodeId, SHIFT_START);
  const visited = new Set();
  let paths = 0;
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) for (let d = 0; d < 3; d++) {
    const history = [a,b,c,d];
    for (let n = 0; n < 4; n++) {
      const partial = replayShift(history.slice(0,n));
      assert.equal(partial.finished, false);
      assert.ok(partial.node);
      assert.equal(partial.node.choices.filter(choice => choice.preferred).length, 1);
      assert.equal(new Set(partial.node.choices.map(choice => choice.label)).size, 3);
      visited.add(partial.nodeId);
    }
    const result = replayShift(history);
    assert.equal(result.finished, true);
    assert.equal(result.node, null);
    assert.equal(result.decisions.length, 4);
    assert.equal(new Set(result.decisions.map(x => x.nodeId)).size, 4);
    assert.equal(result.preferredCount, result.decisions.filter(x => x.selected.preferred).length);
    assert.ok(result.decisions[3].preferred.label.includes("911"));
    paths++;
  }
  assert.equal(paths, 81);
  assert.deepEqual([...visited].sort(), Object.keys(SHIFT_NODES).sort());
});
test("preferred route and recovery routes resolve different subsequent situations", () => {
  assert.equal(replayShift([1,2,1,2]).preferredCount, 4);
  assert.equal(replayShift([0,1,1,2]).preferredCount, 3);
  assert.equal(replayShift([0,0,1,0]).preferredCount, 1);
  assert.equal(replayShift([0]).nodeId, "recover-age");
  assert.equal(replayShift([1]).nodeId, "verify-age");
  assert.equal(replayShift([2]).nodeId, "recover-conflict");
  for (const invalid of [[-1],[3],[1.5],[NaN],[1,2,1,2,0]]) assert.throws(() => replayShift(invalid), RangeError);
});
test("simulation uses the existing private route gate and local-only interaction", () => {
  const page = readFileSync(new URL("../app/course-preview/shift/page.tsx", import.meta.url), "utf8");
  assert.match(page, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(page, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  const ui = readFileSync(new URL("../app/course-preview/shift/ShiftSimulation.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(ui, /fetch\(|localStorage|sessionStorage/);
  assert.match(ui, /Try a different path/);
  const lab = readFileSync(new URL("../app/course-preview/lab/DecisionLab.tsx", import.meta.url), "utf8");
  assert.match(lab, /href="\/course-preview\/shift"/);
});
