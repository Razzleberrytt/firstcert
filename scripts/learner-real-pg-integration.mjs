/**
 * Disposable real-driver integration: signed JWT -> session DB -> learner RLS.
 *
 * This test MUST NEVER run against a hosted, shared or production database.
 * It reuses real node-postgres pooled connections against the throwaway CI
 * PostgreSQL 16 service, using separate, narrowly granted synthetic logins.
 *
 * No Next.js routes, public accounts, actual Supabase or real student data.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import ts from "typescript";
import pg from "pg";
const { Pool } = pg;
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";

if (process.env.CI !== "true" ||
    process.env.FIRSTCERT_ALLOW_DISPOSABLE_DB_CONTRACT !== "yes" ||
    process.env.PGHOST !== "127.0.0.1" ||
    process.env.PGDATABASE !== "firstcert_contract" ||
    process.env.PGPORT !== "5432" ||
    process.env.PGUSER !== "postgres" ||
    process.env.PGPASSWORD !== "ci-disposable-postgres-only") {
  throw new Error("Refusing real pg adapter test outside exact throwaway CI PostgreSQL settings");
}

const PROJECT = "abcdefghijklmnopqrst";
const USERS = [
  "00000000-0000-4000-8000-000000000001",
  "00000000-0000-4000-8000-000000000002",
];
const SESSIONS = [
  "30000000-0000-4000-8000-000000000001",
  "30000000-0000-4000-8000-000000000002",
];
const ENROLLMENTS = [
  "10000000-0000-4000-8000-000000000001",
  "10000000-0000-4000-8000-000000000002",
];

function loadTs(path, imports) {
  const js = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const holder = { exports: {} };
  new Function("require", "module", "exports", js)(
    name => {
      if (!Object.hasOwn(imports, name)) throw new Error("Unexpected import: " + name);
      return imports[name];
    }, holder, holder.exports,
  );
  return holder.exports;
}

const identity = loadTs("lib/learner/verified-session.ts", {
  jose: await import("jose"),
});
const learner = loadTs("lib/learner/read-gateway.ts", {
  "./verified-session": identity,
});
const liveness = loadTs("lib/learner/session-liveness.ts", {
  "./read-gateway": learner,
});

function privatePool(user, password) {
  return new Pool({
    host: "127.0.0.1", port: 5432, database: "firstcert_contract",
    user, password, ssl: false,
    max: 1, min: 0, connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 1000,
    statement_timeout: 5000,
  });
}
const authPg = privatePool("firstcert_ci_session_login", "ci-test-session-only-NOT-PROD");
const learnerPg = privatePool("firstcert_ci_learner_login", "ci-test-learner-only-NOT-PROD");
let authCheckouts = 0;
let learnerCheckouts = 0;
const authPool = {
  async connect() {
    authCheckouts++;
    return authPg.connect();
  },
};
const learnerPool = {
  async connect() {
    learnerCheckouts++;
    return learnerPg.connect();
  },
};

const { publicKey, privateKey } = await generateKeyPair("ES256");
const publicJwk = {
  ...await exportJWK(publicKey), kid: "firstcert-ci-only", alg: "ES256", use: "sig",
};
const localKeys = createLocalJWKSet({ keys: [publicJwk] });
async function bearer(userId, sessionId) {
  const jwt = await new SignJWT({
    sub: userId, session_id: sessionId,
    role: "authenticated", is_anonymous: false,
  }).setProtectedHeader({ alg: "ES256", kid: "firstcert-ci-only", typ: "JWT" })
    .setIssuer(`https://${PROJECT}.supabase.co/auth/v1`)
    .setAudience("authenticated")
    .setIssuedAt().setExpirationTime("15m")
    .sign(privateKey);
  return "Bearer " + jwt;
}

const verifyAndRead = learner.createLearnerReadGateway({
  pool: learnerPool,
  projectRef: PROJECT,
  keyResolver: localKeys,
  isActiveSession: liveness.createPostgresActiveSessionCheck(authPool),
});

function administer(sql) {
  // Only the synthetic test superuser against the exact CI throwaway DB.
  const result = spawnSync("psql",
    ["-X", "--no-psqlrc", "-q", "-v", "ON_ERROR_STOP=1", "-c", sql], {
      encoding: "utf8", env: process.env, timeout: 15000,
    });
  assert.equal(result.status, 0, result.stderr || result.error?.message);
}

async function pidAndReset(pool, expectedUser) {
  const { rows } = await pool.query(`
    select pg_backend_pid() as pid, current_user as "user",
      current_role as "role",
      coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), 'UNSET') as claim
  `);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].user, expectedUser);
  assert.equal(rows[0].role, expectedUser);
  assert.equal(rows[0].claim, "UNSET");
  return rows[0].pid;
}

try {
  console.log("Exercising real pooled PostgreSQL connections with signed fictional learner tokens...");
  await pidAndReset(authPg, "firstcert_ci_session_login");
  await pidAndReset(learnerPg, "firstcert_ci_learner_login");

  // The two login roles have no direct table privileges, even if a DB
  // connection leaks. The gateway must assume its specific read-only role.
  await assert.rejects(authPg.query("select id from auth.sessions"),
    /permission denied/);
  await assert.rejects(learnerPg.query("select user_id from firstcert_private.learner_accounts"),
    /permission denied/);
  await assert.rejects(learnerPg.query("set role firstcert_auth_session_reader"),
    /permission denied/);
  await assert.rejects(authPg.query("set role firstcert_learner_reader"),
    /permission denied/);
  console.log("PASS: actual pg logins cannot read tables or cross-assume the other role");

  // pg-pool deliberately destroys a connection after pool.query() raises
  // a permission error, even without a surrounding transaction. Establish
  // the physical-backend reuse baseline AFTER those intentional failures.
  const originalAuthPid = await pidAndReset(authPg, "firstcert_ci_session_login");
  const originalLearnerPid = await pidAndReset(learnerPg, "firstcert_ci_learner_login");

  for (let i = 0; i < USERS.length; i++) {
    const snapshot = await verifyAndRead(await bearer(USERS[i], SESSIONS[i]));
    assert.equal(snapshot.account?.userId, USERS[i], "returned account must match signed user");
    assert.equal(snapshot.enrollments.length, 1);
    assert.equal(snapshot.enrollments[0].learnerId, USERS[i]);
    assert.equal(snapshot.enrollments[0].id, ENROLLMENTS[i]);
    assert.equal(snapshot.lessonReviews.length, 1);
    assert.equal(snapshot.lessonReviews[0].enrollmentId, ENROLLMENTS[i]);
    assert.equal(await pidAndReset(authPg, "firstcert_ci_session_login"), originalAuthPid,
      "auth pool must reuse one clean physical backend connection");
    assert.equal(await pidAndReset(learnerPg, "firstcert_ci_learner_login"), originalLearnerPid,
      "learner pool must reuse one clean physical backend connection");
  }

  const [concurrentA, concurrentB] = await Promise.all([
    verifyAndRead(await bearer(USERS[0], SESSIONS[0])),
    verifyAndRead(await bearer(USERS[1], SESSIONS[1])),
  ]);
  assert.equal(concurrentA.account.userId, USERS[0]);
  assert.equal(concurrentB.account.userId, USERS[1]);
  assert.equal(await pidAndReset(learnerPg, "firstcert_ci_learner_login"), originalLearnerPid,
    "single pooled learner backend must reset after overlapping requests");
  console.log("PASS: real prepared-parameter SQL, RLS and pooled identity isolation for two signed learners");

  // Verify the reader cannot query protected fields or other people's rows
  // even with a valid transaction-scoped claim.
  const client = await learnerPg.connect();
  try {
    await client.query("BEGIN TRANSACTION READ ONLY");
    await client.query("SET LOCAL ROLE firstcert_learner_reader");
    await client.query("select set_config('request.jwt.claim.sub', $1, true)", [USERS[0]]);
    const scoped = await client.query("select user_id from firstcert_private.learner_accounts");
    assert.deepEqual(scoped.rows.map(row => row.user_id), [USERS[0]]);
    const others = await client.query(
      "select count(*)::int as count from firstcert_private.enrollments where learner_id=$1::uuid",
      [USERS[1]],
    );
    assert.equal(others.rows[0].count, 0);
    await client.query("COMMIT");
  } finally {
    client.release();
  }
  assert.equal(await pidAndReset(learnerPg, "firstcert_ci_learner_login"), originalLearnerPid);

  // Forged JWT must never allocate a DB connection. A correctly signed token
  // with a mismatched, missing or revoked session must never touch learner DB.
  const validA = await bearer(USERS[0], SESSIONS[0]);
  const [authPart, body, sig] = validA.slice(7).split(".");
  const tampered = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  tampered.sub = USERS[1];
  const forged = "Bearer " + authPart + "." +
    Buffer.from(JSON.stringify(tampered)).toString("base64url") + "." + sig;
  const beforeAuth = authCheckouts, beforeLearner = learnerCheckouts;
  assert.equal(await verifyAndRead(forged), null);
  assert.equal(authCheckouts, beforeAuth);
  assert.equal(learnerCheckouts, beforeLearner);

  assert.equal(await verifyAndRead(await bearer(USERS[1], SESSIONS[0])), null);
  assert.equal(await verifyAndRead(await bearer(
    USERS[0], "30000000-0000-4000-8000-000000000099")), null);
  assert.equal(learnerCheckouts, beforeLearner);
  console.log("PASS: invalid signature, wrong session owner and unknown session fail closed");

  // Make changes through the separate synthetic test administrator, never
  // through either restricted pool: status checks must see database changes.
  administer(`update auth.sessions set not_after=now() - interval '10 minutes'
    where id='${SESSIONS[1]}'`);
  assert.equal(await verifyAndRead(await bearer(USERS[1], SESSIONS[1])), null);
  administer(`delete from auth.sessions where id='${SESSIONS[0]}'`);
  assert.equal(await verifyAndRead(await bearer(USERS[0], SESSIONS[0])), null);
  assert.equal(learnerCheckouts, beforeLearner);
  console.log("PASS: real PostgreSQL expiry and deletion take effect for subsequent requests");

  // Fault injection uses an actual pooled PostgreSQL connection, then fails
  // after SET LOCAL ROLE but before COMMIT. The gateway must ROLLBACK and
  // discard it; no next learner may inherit its active RLS identity.
  administer(`insert into auth.sessions(id,user_id)
    values('${SESSIONS[0]}','${USERS[0]}')`);
  const unstablePool = {
    async connect() {
      const live = await learnerPg.connect();
      return {
        async query(sql, params) {
          if (sql.includes('from firstcert_private.enrollments')) {
            throw new Error('CI injected query failure after scoped role');
          }
          return live.query(sql, params);
        },
        release(error) { live.release(error); },
      };
    },
  };
  const unstableReader = learner.createLearnerReadGateway({
    pool: unstablePool,
    projectRef: PROJECT,
    keyResolver: localKeys,
    isActiveSession: liveness.createPostgresActiveSessionCheck(authPool),
  });
  await assert.rejects(unstableReader(await bearer(USERS[0], SESSIONS[0])),
    /CI injected query failure/);
  const afterFault = await pidAndReset(learnerPg, "firstcert_ci_learner_login");
  assert.notEqual(afterFault, originalLearnerPid,
    "discarded failed DB backend must not be returned to the pool");
  assert.equal((await verifyAndRead(await bearer(USERS[0], SESSIONS[0]))).account.userId,
    USERS[0], "later valid requests continue with clean DB role and identity");
  console.log("PASS: query failure rolls back, discards real pg backend and later requests remain isolated");
  console.log("SUCCESS: signed JWT -> active PostgreSQL Auth session -> real pooled PostgreSQL learner RLS, disposable CI only");
} finally {
  await Promise.allSettled([authPg.end(), learnerPg.end()]);
}
