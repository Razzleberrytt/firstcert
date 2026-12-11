import test from "node:test";
import assert from "node:assert/strict";
import { createInstructorReviewPacket } from "../scripts/export-instructor-review.mjs";

test("instructor review packet is complete, deterministic and private", () => {
  const packet = createInstructorReviewPacket();
  assert.deepEqual(packet, createInstructorReviewPacket());
  assert.equal(packet.schemaVersion, 1);
  assert.ok(packet.courseVersion);
  assert.match(packet.classification, /PRIVATE NONCREDIT.*NOT TABC APPROVED/);
  assert.equal(packet.reviewStatus, "pending independent review");
  assert.equal(packet.items.length, 40);
  assert.equal(new Set(packet.items.map(q => q.id)).size, 40);
  assert.equal(packet.sources.length, 12);
  const sourceIds = new Set(packet.sources.map(s => s.id));
  const lessons = new Map();
  for (const item of packet.items) {
    assert.deepEqual(Object.keys(item).sort(), ["id", "lessonId", "prompt", "options",
      "evidenceKind", "sourceIds", "existingHold", "review"].sort());
    assert.equal(item.options.length, 4);
    assert.equal(new Set(item.options).size, 4);
    assert.ok(item.prompt && item.options.every(Boolean));
    assert.ok(item.sourceIds.length && item.sourceIds.every(id => sourceIds.has(id)));
    assert.equal(item.review.disposition, "pending");
    for (const [key, value] of Object.entries(item.review)) {
      if (key !== "disposition") assert.equal(value, null);
    }
    lessons.set(item.lessonId, (lessons.get(item.lessonId) ?? 0) + 1);
  }
  assert.equal(lessons.size, 8);
  assert.ok([...lessons.values()].every(n => n === 5));
  assert.deepEqual(packet.items.filter(q => q.existingHold !== "none").map(q => q.id).sort(),
    ["D04", "S05", "T02", "T04"]);
  assert.doesNotMatch(JSON.stringify(packet), /"(?:correctIndex|correctAnswer|explanation|wrongChoiceFeedback|editorialNote)"\s*:/);
  assert.ok(Object.values(packet.reviewer).every(value => value === null));
});
