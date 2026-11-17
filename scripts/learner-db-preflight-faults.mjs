/**
 * CI-ONLY negative security tests. Each deliberate corruption is applied
 * inside a transaction against a disposable Postgres database and ROLLED
 * BACK. These mutations must never be run against hosted infrastructure.
 */
import assert from "node:assert/strict";
import pg from "pg";
import { auditLearnerDatabase } from "../lib/learner/deployment-preflight.mjs";

const env = process.env;
if (env.CI !== "true" ||
    env.FIRSTCERT_ALLOW_DISPOSABLE_DB_CONTRACT !== "yes" ||
    env.PGHOST !== "127.0.0.1" ||
    env.PGPORT !== "5432" ||
    env.PGDATABASE !== "firstcert_contract" ||
    env.PGUSER !== "postgres" ||
    env.PGPASSWORD !== "ci-disposable-postgres-only") {
  throw new Error("Refusing sabotage tests outside disposable CI database");
}
const pool = new pg.Pool({
  host: "127.0.0.1", port: 5432, database: "firstcert_contract",
  user: "postgres", password: "ci-disposable-postgres-only",
  ssl: false, max: 1, connectionTimeoutMillis: 5000,
  statement_timeout: 8000,
});
const client = await pool.connect();
const scan = () => auditLearnerDatabase(sql => client.query(sql));
const scenarios = [
  {
    name: "public anonymous schema access",
    mutation: "grant usage on schema firstcert_private to anon",
    expectedId: "browser_roles_no_private_schema_access",
  },
  {
    name: "disabled enrollment RLS",
    mutation: "alter table firstcert_private.enrollments disable row level security",
    expectedId: "private_rls_eight_tables",
  },
  {
    name: "exposed Auth session ID column",
    mutation: "grant select (id) on auth.sessions to authenticated",
    expectedId: "browser_roles_no_auth_session_reads",
  },
  {
    name: "reader gets exam attempt ID column",
    mutation: "grant select (id) on firstcert_private.exam_attempts to firstcert_learner_reader",
    expectedId: "reader_no_sensitive_tables",
  },
  {
    name: "disabled audit evidence trigger",
    mutation: "alter table firstcert_private.audit_events disable trigger fc_audit_events_no_modify",
    expectedId: "append_only_triggers_four_enabled",
  },
  {
    name: "reader can impersonate Auth role",
    mutation: "grant firstcert_auth_session_reader to firstcert_ci_learner_login with inherit false",
    expectedId: "ci_logins_noinherit_and_disjoint_set_rights",
  },
];

try {
  const start = await scan();
  assert.equal(start.status, "PASS", JSON.stringify(start.findings));
  for (const scenario of scenarios) {
    await client.query("BEGIN");
    try {
      await client.query(scenario.mutation);
      const result = await scan();
      assert.equal(result.status, "BLOCKED", scenario.name);
      assert.equal(result.productionReady, false);
      assert.ok(result.findings.some(x =>
        x.id === scenario.expectedId && x.status !== "PASS"),
      `Expected ${scenario.expectedId} to detect ${scenario.name}`);
      console.log("PASS: caught " + scenario.name);
    } finally {
      await client.query("ROLLBACK");
    }
    const restored = await scan();
    assert.equal(restored.status, "PASS", "Rollback did not restore " + scenario.name);
  }
  console.log("SUCCESS: six corruptions detected and fully rolled back in disposable CI");
} finally {
  client.release();
  await pool.end();
}
