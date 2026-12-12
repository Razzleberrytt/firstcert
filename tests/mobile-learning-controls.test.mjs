import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const mobile = css.slice(css.indexOf("/* Private learning activities: consistent touch targets"));
test("private learning controls include responsive intrinsic sizing and focus rules", () => {
  assert.match(mobile, /\.course-page fieldset\s*\{\s*min-inline-size: 0/);
  assert.match(mobile, /\.course-page legend\s*\{[^}]*overflow-wrap: anywhere/);
  assert.match(mobile, /\.course-answer:has\(input:focus-visible\)\s*\{[^}]*outline: 3px solid/);
  assert.match(mobile, /\.course-page \.course-manual-link\s*\{[^}]*min-height: 44px/);
  assert.match(mobile, /\.course-page \.course-content summary\s*\{[^}]*min-height: 44px/);
  assert.match(mobile, /summary:focus-visible\s*\{[^}]*outline: 3px solid/);
  assert.match(mobile, /@media \(max-width: 560px\)/);
  assert.match(mobile, /\.course-page \.course-content \.course-secondary\s*\{[^}]*width: 100%; white-space: normal/);
});
