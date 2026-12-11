import test from "node:test";
import assert from "node:assert/strict";
import { createInstructorReviewPacket, loadInstructorQuestionBank } from "../scripts/export-instructor-review.mjs";
import { reconcileInstructorReview } from "../scripts/reconcile-instructor-review.mjs";

function syntheticReview() {
  const packet = createInstructorReviewPacket();
  const keys = new Map(loadInstructorQuestionBank().map(q => [q.id, q.correctIndex]));
  packet.reviewer = { name: "Synthetic test", qualifications: "Fixture only", reviewDate: "2026-12-10" };
  for (const item of packet.items) Object.assign(item.review, {
    independentBestOptionIndex: keys.get(item.id), factualAccuracy: "pass", clarity: "pass",
    fairness: "pass", practicalRelevance: "pass", distractorQuality: "pass",
    disposition: "accept", evidenceChecked: "Synthetic fixture only",
  });
  return packet;
}

test("blank packet fails closed without inventing reviewer approval", () => {
  const report = reconcileInstructorReview(createInstructorReviewPacket());
  assert.equal(report.reconciled, 0);
  assert.equal(report.unresolved, 40);
  assert.equal(report.preservedHolds, 4);
  assert.equal(report.reviewerDetailsRecorded, false);
  assert.equal(report.officialApproval, false);
});

test("synthetically accepted packet cannot clear existing holds", () => {
  const packet = syntheticReview();
  const report = reconcileInstructorReview(packet);
  assert.equal(report.reconciled, 36);
  assert.equal(report.unresolved, 4);
  assert.equal(report.disagreements, 0);
  assert.equal(report.officialApproval, false);
  assert.doesNotMatch(JSON.stringify(report), /Synthetic test|Fixture only|correctIndex|independentBestOptionIndex/);
  for (const item of report.findings.filter(f => f.existingHold !== "none")) {
    assert.ok(item.reasons.includes("existing-editorial-hold"));
  }
});

test("disagreements, proposed edits, missing evidence and invalid ratings cannot pass", () => {
  const packet = syntheticReview();
  const eligible = packet.items.filter(i => i.existingHold === "none");
  eligible[0].review.independentBestOptionIndex = (eligible[0].review.independentBestOptionIndex + 1) % 4;
  eligible[1].review.proposedRevision = "Revise wording";
  eligible[2].review.evidenceChecked = "";
  eligible[3].review.clarity = "concern";
  const report = reconcileInstructorReview(packet);
  assert.equal(report.reconciled, 32);
  assert.equal(report.unresolved, 8);
  assert.equal(report.disagreements, 1);
  eligible[3].review.clarity = "maybe";
  assert.throws(() => reconcileInstructorReview(packet), /Invalid clarity/);
});

test("altered, missing, duplicate and reordered immutable items are rejected", () => {
  for (const mutate of [
    p => { p.items[0].prompt += " changed"; },
    p => { p.items.pop(); },
    p => { p.items[1] = p.items[0]; },
    p => { p.items.reverse(); },
    p => { p.sources[0].url = "https://example.invalid"; },
    p => { p.items[0].existingHold = "fabricated"; },
    p => { p.items[0].review.independentBestOptionIndex = 9; },
  ]) {
    const packet = syntheticReview();
    mutate(packet);
    assert.throws(() => reconcileInstructorReview(packet));
  }
});
