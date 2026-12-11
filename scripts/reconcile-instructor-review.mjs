// Private offline instructor review reconciliation. Never import in client code.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { createInstructorReviewPacket, loadInstructorQuestionBank } from "./export-instructor-review.mjs";

const dimensions = ["factualAccuracy", "clarity", "fairness", "practicalRelevance", "distractorQuality"];
const isText = value => typeof value === "string" && value.trim().length > 0;
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const validDate = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const without = (obj, key) => Object.fromEntries(Object.entries(obj).filter(([k]) => k !== key));

export function reconcileInstructorReview(packet) {
  const original = createInstructorReviewPacket();
  const keys = new Map(loadInstructorQuestionBank().map(q => [q.id, q.correctIndex]));
  // Compare the entire immutable export, not only version labels or question IDs.
  if (!isObject(packet) || !Array.isArray(packet.items) || !isObject(packet.reviewer) ||
      !isDeepStrictEqual(without(without(without(packet, "reviewer"), "reviewStatus"), "items"),
        without(without(without(original, "reviewer"), "reviewStatus"), "items")) ||
      packet.items.length !== original.items.length) {
    throw Error("Packet metadata or coverage does not match current private export");
  }
  const reviewerRecorded = isText(packet.reviewer.name) && isText(packet.reviewer.qualifications) &&
    validDate(packet.reviewer.reviewDate);
  const findings = original.items.map((item, index) => {
    const submitted = packet.items[index];
    if (!isObject(submitted) || !isObject(submitted.review) ||
        !isDeepStrictEqual(without(submitted, "review"), without(item, "review"))) {
      throw Error("Immutable question or source mismatch at " + item.id);
    }
    const review = submitted.review;
    if (!isDeepStrictEqual(Object.keys(review).sort(), Object.keys(item.review).sort())) {
      throw Error("Unexpected review fields at " + item.id);
    }
    if (!["pending", "accept", "revise", "hold"].includes(review.disposition)) {
      throw Error("Invalid disposition at " + item.id);
    }
    if (review.independentBestOptionIndex !== null &&
      (!Number.isInteger(review.independentBestOptionIndex) ||
        review.independentBestOptionIndex < 0 || review.independentBestOptionIndex >= item.options.length)) {
      throw Error("Invalid independent answer at " + item.id);
    }
    for (const dimension of dimensions) {
      if (![null, "pass", "concern"].includes(review[dimension])) throw Error("Invalid " + dimension + " at " + item.id);
    }
    for (const field of ["evidenceChecked", "proposedRevision", "notes"]) {
      if (review[field] !== null && typeof review[field] !== "string") throw Error("Invalid " + field + " at " + item.id);
    }
    const agreement = review.independentBestOptionIndex === null ? null :
      review.independentBestOptionIndex === keys.get(item.id);
    const reasons = [];
    if (item.existingHold !== "none") reasons.push("existing-editorial-hold");
    if (!reviewerRecorded) reasons.push("reviewer-details-incomplete");
    if (review.disposition !== "accept") reasons.push("disposition-" + review.disposition);
    if (agreement !== true) reasons.push(agreement === null ? "independent-answer-missing" : "answer-disagreement");
    if (dimensions.some(d => review[d] !== "pass")) reasons.push("quality-dimensions-unresolved");
    if (!isText(review.evidenceChecked)) reasons.push("source-review-missing");
    if (isText(review.proposedRevision)) reasons.push("revision-proposed");
    return { id: item.id, lessonId: item.lessonId, agreement, existingHold: item.existingHold,
      status: reasons.length ? "requires-follow-up" : "editorially-reconciled", reasons };
  });
  return {
    classification: original.classification,
    courseVersion: original.courseVersion,
    reviewerDetailsRecorded: reviewerRecorded,
    total: findings.length,
    reconciled: findings.filter(f => f.status === "editorially-reconciled").length,
    unresolved: findings.filter(f => f.status === "requires-follow-up").length,
    disagreements: findings.filter(f => f.agreement === false).length,
    preservedHolds: findings.filter(f => f.existingHold !== "none").length,
    officialApproval: false,
    findings,
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  if (process.argv.length !== 3) throw Error("Usage: node scripts/reconcile-instructor-review.mjs <private-packet.json>");
  const result = reconcileInstructorReview(JSON.parse(readFileSync(process.argv[2], "utf8")));
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
}
