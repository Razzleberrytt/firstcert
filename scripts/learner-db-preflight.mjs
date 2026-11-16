/**
 * CI-ONLY preflight for the unapplied FirstCert learner database contract.
 *
 * Requires exact local ephemeral database settings. This script never
 * provisions a hosted project, writes data, opens a public route or claims
 * regulatory approval. It runs SELECT-only checks inside READ ONLY tx.
 */
import assert from "node:assert/strict";
import pg from "pg";
import { auditLearnerDatabase } from "../lib/learner/deployment-preflight.mjs";

function assertDisposableCi() {
  const env = process.env;
  if (env.CI !== "true" ||
      env.FIRSTCERT_ALLOW_DISPOSABLE_DB_CONTRACT !== "yes" ||
      env.PGHOST !== "127.0.0.1" ||
      env.PGPORT !== "5432" ||
      env.PGDATABASE !== "firstcert_contract" ||
      env.PGUSER !== "postgres" ||
      env.PGPASSWORD !== "ci-disposable-postgres-only") {
    throw new Error("Refusing preflight outside exact disposable CI database");
  }
}

assertDisposableCi();
const pool = new pg.Pool({
  host: "127.0.0.1", port: 5432, database: "firstcert_contract",
  user: "postgres", password: "ci-disposable-postgres-only",
  ssl: false, max: 1, connectionTimeoutMillis: 5000,
  statement_timeout: 8000,
});
let client;
let mustDiscard = false;
try {
  client = await pool.connect();
  await client.query("BEGIN TRANSACTION READ ONLY");
  const identity = await client.query("select current_database() as db, current_user as role");
  assert.equal(identity.rows[0]?.db, "firstcert_contract");
  assert.equal(identity.rows[0]?.role, "postgres");
  const result = await auditLearnerDatabase(sql => client.query(sql));
  await client.query("COMMIT");
  console.log(JSON.stringify(result, null, 2));
  if (result.status !== "PASS") {
    throw new Error("Learner database security preflight BLOCKED; see check IDs above");
  }
  console.log("SUCCESS: disposable database security preflight; productionReady=false");
} catch (error) {
  mustDiscard = true;
  if (client) {
    try { await client.query("ROLLBACK"); } catch {}
  }
  throw error;
} finally {
  if (client) client.release(mustDiscard ? new Error("Discard failed preflight connection") : undefined);
  await pool.end();
}
