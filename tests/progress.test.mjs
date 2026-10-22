import assert from "node:assert/strict";
import { test } from "node:test";
import { percentForStage, estimateRemainingHours, isOverTimebox } from "../lib/progress.mjs";

test("completion stages are fixed and verifiable", () => {
  assert.equal(percentForStage("NOT_STARTED"), 0);
  assert.equal(percentForStage("MERGED"), 100);
  assert.throws(() => percentForStage("DONEISH"), RangeError);
});
test("remaining effort never goes below zero", () => {
  assert.equal(estimateRemainingHours(4, 1.5), 2.5);
  assert.equal(estimateRemainingHours(4, 6), 0);
  assert.throws(() => estimateRemainingHours(-1, 1), RangeError);
});
test("twice the estimate triggers escalation", () => {
  assert.equal(isOverTimebox(3, 5.9), false);
  assert.equal(isOverTimebox(3, 6), true);
  assert.throws(() => isOverTimebox(0, 1), RangeError);
});

