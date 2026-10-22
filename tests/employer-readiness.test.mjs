import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const employerPage = readFileSync("app/employers/page.tsx", "utf8");
const homePage = readFileSync("app/page.tsx", "utf8");
const loiPage = readFileSync("app/employers/loi/page.tsx", "utf8");
const doc = readFileSync("docs/EMPLOYER-VALIDATION.md", "utf8");

test("employer page clearly discloses preapproval and separates the three milestones", () => {
  assert.match(employerPage, /not a TABC-approved/);
  assert.match(employerPage, /not yet\s+available for purchase/);
  assert.match(employerPage, /No courses, enrollments, certificates, payments/);
  assert.match(employerPage, /not a state permit/);
  assert.match(employerPage, /Sending is not state acceptance/);
  assert.match(employerPage, /TABC controls permit approval and timing/);
});

test("3 PM Central target is explicitly conditional, not an offered guarantee", () => {
  assert.match(employerPage, /target is a published 3 PM Central/);
  assert.match(employerPage, /neither is guaranteed or available yet/);
  assert.match(loiPage, /if.*TABC permits/);
  assert.match(loiPage, /State receipt and/);
});

test("employer price accurately discloses both state charges", () => {
  assert.match(employerPage, /proposed/);
  assert.match(employerPage, /\$34\.99 per seat/);
  assert.match(employerPage, /\$15 state training registration fee/);
  assert.match(employerPage, /separate \$20 TABC permit/);
});

test("research CTA requires server-side storage and privacy configuration", () => {
  assert.match(employerPage, /FIRSTCERT_FORM_ENABLED/);
  assert.match(employerPage, /AIRTABLE_PERSONAL_ACCESS_TOKEN/);
  assert.match(employerPage, /AIRTABLE_BASE_ID/);
  assert.match(employerPage, /AIRTABLE_TABLE_ID/);
  assert.match(employerPage, /FIRSTCERT_PRIVACY_CONTACT_EMAIL/);
  assert.match(employerPage, /intakeReady \?/);
  assert.match(employerPage, /research intake is not yet enabled/);
  assert.doesNotMatch(employerPage, /<form\\b/i);
});

test("printable LOI gathers conditional intent locally, never sells or saves seats", () => {
  assert.match(loiPage, /"use client"/);
  assert.match(loiPage, /Print or save as PDF/);
  assert.match(loiPage, /window\.print\(\)/);
  assert.match(loiPage, /not a reservation, purchase order/);
  assert.match(loiPage, /No seats are reserved/);
  assert.match(loiPage, /not transmit or save it/);
  assert.match(loiPage, /No payment or deposit/);
});

test("homepage and demand standard clearly distinguish LOIs from sales", () => {
  assert.match(homePage, /href="\/employers\/"/);
  assert.match(employerPage, /href="\/employers\/loi\/"/);
  assert.match(doc, /not a purchase/i);
  assert.match(doc, /conditional letter of intent/i);
  assert.match(doc, /Only count genuine paid transactions after all/);
});
