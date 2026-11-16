import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("npm dependency tree is locked and reflects package manifest", () => {
  const manifest = JSON.parse(readFileSync("package.json", "utf8"));
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
  assert.equal(lock.lockfileVersion, 3);
  assert.equal(lock.name, manifest.name);
  assert.equal(lock.version, manifest.version);
  assert.deepEqual(lock.packages[""].dependencies, manifest.dependencies);
  assert.deepEqual(lock.packages[""].devDependencies, manifest.devDependencies);
  assert.ok(Object.keys(lock.packages).length > 100, "Expected a resolved dependency tree");
  assert.ok(lock.packages["node_modules/next"]?.version.startsWith("16."));
  assert.ok(lock.packages["node_modules/typescript"]?.version.startsWith("5."));
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path === "") continue;
    assert.ok(entry.version, path + " must have a fixed resolved version");
    if (entry.resolved?.startsWith("https://registry.npmjs.org/")) {
      assert.match(entry.integrity, /^sha(512|384|256)-/, path + " must have tarball integrity");
    }
  }
});

test("continuous integration must use clean installs from lockfile", () => {
  const workflow = readFileSync(".github/workflows/ci.yml", "utf8");
  assert.match(workflow, /node-version: "22"/);
  assert.match(workflow, /cache-dependency-path: package-lock\.json/);
  assert.match(workflow, /npm ci --no-audit --no-fund/);
  assert.doesNotMatch(workflow, /npm install/);
  assert.match(workflow, /npm run typecheck/);
  assert.match(workflow, /npm run lint/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm run build/);
});
