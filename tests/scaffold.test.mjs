import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("Next.js scaffold scripts exist", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.private, true);
  assert.equal(pkg.scripts.build, "next build");
  assert.equal(pkg.scripts.typecheck, "tsc --noEmit");
  assert.equal(pkg.scripts.lint, "eslint .");
  assert.ok(existsSync(new URL("../app/page.tsx", import.meta.url)));
});

test("pre-approval homepage does not provide enrollment or certificates", () => {
  const page = read("app/page.tsx");
  assert.match(page, /Regulatory review is pending/);
  assert.match(page, /No training, enrollment, certificate/);
  assert.doesNotMatch(page, /checkout|stripe|issueCertificate|submitExam/);
});

test("regulatory gates and timeboxed cards are present", () => {
  assert.match(read("docs/REGULATORY-GATES.md"), /18-question TABC/);
  assert.match(read("tasks/README.md"), /At 2× the estimate/);
  assert.match(read("tasks/backlog.csv"), /FC-001/);
});
