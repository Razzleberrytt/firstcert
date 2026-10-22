import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const employerPage = readFileSync("app/employers/page.tsx", "utf8");
const homePage = readFileSync("app/page.tsx", "utf8");
const doc = readFileSync("docs/EMPLOYER-VALIDATION.md", "utf8");

test("employer research route discloses non-approval and unavailable purchases", () => {
  assert.match(employerPage, /not a TABC-approved/);
  assert.match(employerPage, /no available course, enrollment, certificate,/);
  assert.match(employerPage, /purchase, or reservation/);
  assert.match(employerPage, /not a state permit/);
  assert.match(employerPage, /Sending does not prove state acceptance/);
});

test("research CTA remains disabled without a configured valid HTTPS form", () => {
  assert.match(employerPage, /NEXT_PUBLIC_FIRSTCERT_EMPLOYER_INTEREST_FORM_URL/);
  assert.match(employerPage, /parsed\.protocol === "https:"/);
  assert.match(employerPage, /interestFormUrl \?/);
  assert.match(employerPage, /feedback form is not yet connected/);
  assert.doesNotMatch(employerPage, /<form\b/i);
  assert.doesNotMatch(employerPage, /<input\b/i);
});

test("homepage exposes research route and demand standard remains explicit", () => {
  assert.match(homePage, /href="\/employers\/"/);
  assert.match(doc, /not a purchase/i);
  assert.match(doc, /conditional letter of intent/i);
  assert.match(doc, /Only count genuine paid transactions after all/);
});
