import assert from "node:assert/strict";
import test from "node:test";
import { PREFLIGHT_CHECKS, auditLearnerDatabase } from "../lib/learner/deployment-preflight.mjs";

test("all preflight queries are static SELECTs with unique, named controls", () => {
  assert.ok(PREFLIGHT_CHECKS.length >= 14);
  assert.equal(new Set(PREFLIGHT_CHECKS.map(check => check.id)).size, PREFLIGHT_CHECKS.length);
  for (const check of PREFLIGHT_CHECKS) {
    assert.match(check.id, /^[a-z][a-z0-9_]+$/);
    assert.match(check.sql, /^select\b/i);
    assert.doesNotMatch(check.sql, /;\s*(?:insert|update|delete|alter|drop|grant|revoke|truncate)\b/i);
    assert.ok(check.sql.length > 30);
  }
});

test("all successful static SQL checks pass but never authorize launch", async () => {
  const queried = [];
  const audit = await auditLearnerDatabase(async sql => {
    queried.push(sql);
    return { rows: [{ ok: true }] };
  });
  assert.equal(audit.status, "PASS");
  assert.equal(audit.productionReady, false);
  assert.equal(audit.checked, PREFLIGHT_CHECKS.length);
  assert.deepEqual(queried, PREFLIGHT_CHECKS.map(x => x.sql));
  assert.ok(audit.findings.every(x => x.status === "PASS"));
});

test("any failed or missing check is blocked without leaking DB errors", async () => {
  const failing = PREFLIGHT_CHECKS[4];
  const errors = [
    async sql => ({ rows: [{ ok: sql === failing.sql ? false : true }] }),
    async sql => ({ rows: sql === failing.sql ? [] : [{ ok: true }] }),
    async sql => ({ rows: [{ ok: sql === failing.sql ? "t" : true }] }),
    async sql => {
      if (sql === failing.sql) throw new Error("secret://production-password-not-for-output");
      return { rows: [{ ok: true }] };
    },
  ];
  for (const query of errors) {
    const audit = await auditLearnerDatabase(query);
    assert.equal(audit.status, "BLOCKED");
    assert.equal(audit.productionReady, false);
    assert.equal(audit.findings.filter(x => x.status !== "PASS").length, 1);
    assert.equal(JSON.stringify(audit).includes("production-password"), false);
  }
});

test("preflight rejects missing query implementation", async () => {
  await assert.rejects(auditLearnerDatabase(undefined), /read-only SQL query/);
});
