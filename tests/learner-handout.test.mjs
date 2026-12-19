import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const handout = readFileSync("app/course-preview/handout/page.tsx", "utf8");
const manual = readFileSync("app/course-preview/manual/page.tsx", "utf8");

test("learner handout stays private, unindexed, and non-credit", () => {
  assert.match(handout, /if \(!coursePreviewReady\(\)\) notFound\(\)/);
  assert.match(handout, /if \(!validPreviewSession\(token\)\) notFound\(\)/);
  assert.match(handout, /robots: \{ index: false, follow: false \}/);
  assert.match(handout, /NOT TABC APPROVED\. NON-CREDIT DRAFT\./);
  assert.match(handout, /not an examination, a completion certificate, or a state permit/);
});

test("learner handout contains curriculum teaching text and prompts without instructor answers", () => {
  assert.match(handout, /COURSE_LESSONS\.map/);
  assert.match(handout, /lesson\.sections\.map/);
  assert.match(handout, /lesson\.exercise\.prompt/);
  assert.match(handout, /lesson\.sources\.map/);
  assert.doesNotMatch(handout, /modelResponse|PRACTICE_QUESTIONS|LESSON_CHECKS/);
});

test("instructor manual links to the learner handout and retains print control", () => {
  assert.match(manual, /href="\/course-preview\/handout"/);
  assert.match(manual, /<PrintWorkbookButton \/>/);
});
