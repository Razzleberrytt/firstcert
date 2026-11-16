import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";
import {
  createLocalJWKSet, exportJWK, generateKeyPair, SignJWT,
} from "jose";

function loadTs(path, imports) {
  const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    name => {
      if (!Object.hasOwn(imports, name)) throw new Error("Unexpected module: " + name);
      return imports[name];
    }, module, module.exports,
  );
  return module.exports;
}
const identity = loadTs("lib/learner/verified-session.ts", { jose: await import("jose") });
const gatewayLib = loadTs("lib/learner/read-gateway.ts", { "./verified-session": identity });
const PROJECT = "abcdefghijklmnopqrst";
const ISSUER = `https://${PROJECT}.supabase.co/auth/v1`;
const USER_A = "00000000-0000-4000-8000-000000000001";
const USER_B = "00000000-0000-4000-8000-000000000002";
const SESSION_A = "10000000-0000-4000-8000-000000000001";
const SESSION_B = "10000000-0000-4000-8000-000000000002";
const ENROLL_A = "20000000-0000-4000-8000-000000000001";
const ENROLL_B = "20000000-0000-4000-8000-000000000002";
const { publicKey, privateKey } = await generateKeyPair("ES256");
const jwk = { ...await exportJWK(publicKey), kid: "synthetic-reader", alg: "ES256", use: "sig" };
const keys = createLocalJWKSet({ keys: [jwk] });

async function signed(userId, sessionId) {
  const jwt = await new SignJWT({
    sub: userId, session_id: sessionId,
    role: "authenticated", is_anonymous: false,
  }).setProtectedHeader({ alg: "ES256", kid: "synthetic-reader", typ: "JWT" })
    .setIssuer(ISSUER).setAudience("authenticated")
    .setIssuedAt().setExpirationTime("15m").sign(privateKey);
  return "Bearer " + jwt;
}

function mockPool({ failAt = "", wrongOwner = false } = {}) {
  const clients = [];
  const pool = {
    clients,
    async connect() {
      const record = {
        trace: [], claim: null, transaction: false, role: "backend",
        released: false, releaseError: undefined,
      };
      clients.push(record);
      return {
        async query(sql, parameters = []) {
          if (record.released) throw new Error("use after connection release");
          record.trace.push({ sql, parameters: [...parameters] });
          if (sql === "BEGIN TRANSACTION READ ONLY") {
            if (record.transaction) throw new Error("nested transaction");
            record.transaction = true;
            return { rows: [] };
          }
          if (sql === "SET LOCAL ROLE firstcert_learner_reader") {
            assert.equal(record.transaction, true);
            record.role = "firstcert_learner_reader";
            return { rows: [] };
          }
          if (sql === "select set_config('request.jwt.claim.sub', $1, true)") {
            assert.equal(record.transaction, true);
            assert.equal(record.role, "firstcert_learner_reader");
            assert.equal(parameters.length, 1);
            record.claim = parameters[0];
            return { rows: [{ set_config: record.claim }] };
          }
          if (sql === "ROLLBACK" || sql === "COMMIT") {
            assert.equal(record.transaction, true);
            record.transaction = false;
            record.role = "backend";
            record.claim = null;
            return { rows: [] };
          }
          assert.equal(record.transaction, true, "queries must run in a transaction");
          assert.equal(record.role, "firstcert_learner_reader");
          assert.equal(parameters.length, 1, "every SELECT must constrain owner");
          assert.equal(parameters[0], record.claim, "SQL parameter must match signed user");
          assert.match(sql, /where .*\$1::uuid/si);
          if (failAt && sql.includes(failAt)) throw new Error("synthetic database read error");
          const id = wrongOwner ? USER_B : record.claim;
          if (sql.includes("firstcert_private.learner_accounts")) {
            return { rows: [{ userId: id, state: "review_only", createdAt: "2026-11-16T00:00:00Z" }] };
          }
          if (sql.includes("from firstcert_private.lesson_reviews")) {
            return { rows: [{
              enrollmentId: record.claim === USER_A ? ENROLL_A : ENROLL_B,
              lessonId: "fictional", source: "verified_server_session", reviewedAt: "2026-11-16T00:00:00Z",
            }] };
          }
          if (sql.includes("firstcert_private.enrollments")) {
            return { rows: [{
              id: record.claim === USER_A ? ENROLL_A : ENROLL_B,
              learnerId: id, courseVersion: "ci-draft", state: "draft",
              startedAt: null, createdAt: "2026-11-16T00:00:00Z", updatedAt: "2026-11-16T00:00:00Z",
            }] };
          }
          throw new Error("Unknown SQL statement: " + sql);
        },
        release(error) {
          if (record.released) throw new Error("double release");
          record.released = true;
          record.releaseError = error;
        },
      };
    },
  };
  return pool;
}
function gateway(pool, active = async ({ userId, sessionId }) =>
  (userId === USER_A && sessionId === SESSION_A) ||
  (userId === USER_B && sessionId === SESSION_B)) {
  return gatewayLib.createLearnerReadGateway({
    pool, projectRef: PROJECT, keyResolver: keys, isActiveSession: active,
  });
}

test("real signed synthetic tokens drive fixed read-only transaction and scope data", async () => {
  const pool = mockPool();
  const reader = gateway(pool);
  const first = await reader(await signed(USER_A, SESSION_A));
  assert.equal(first.account.userId, USER_A);
  assert.equal(first.enrollments[0].learnerId, USER_A);
  assert.equal(first.lessonReviews[0].enrollmentId, ENROLL_A);
  assert.equal(Object.isFrozen(first), true);
  assert.equal(Object.isFrozen(first.enrollments), true);
  const rec = pool.clients[0];
  assert.deepEqual(rec.trace.map(c => c.sql === "BEGIN TRANSACTION READ ONLY" ? "BEGIN" :
    c.sql === "SET LOCAL ROLE firstcert_learner_reader" ? "ROLE" :
    c.sql.startsWith("select set_config") ? "CLAIM" :
    c.sql.includes("firstcert_private.learner_accounts") ? "ACCOUNT" :
    c.sql.includes("from firstcert_private.lesson_reviews") ? "REVIEWS" :
    c.sql.includes("firstcert_private.enrollments") ? "ENROLLMENTS" : c.sql),
    ["BEGIN","ROLE","CLAIM","ACCOUNT","ENROLLMENTS","REVIEWS","COMMIT"]);
  assert.equal(rec.released, true);
  assert.equal(rec.releaseError, undefined);
  assert.equal(rec.claim, null);
  assert.equal(rec.role, "backend");
  assert.equal(rec.transaction, false);
});

test("two signed synthetic users never share transaction or query identity", async () => {
  const pool = mockPool();
  const reader = gateway(pool);
  const [a, b] = await Promise.all([
    reader(await signed(USER_A, SESSION_A)),
    reader(await signed(USER_B, SESSION_B)),
  ]);
  assert.equal(a.account.userId, USER_A);
  assert.equal(b.account.userId, USER_B);
  assert.equal(a.enrollments[0].id, ENROLL_A);
  assert.equal(b.enrollments[0].id, ENROLL_B);
  assert.equal(pool.clients.length, 2);
  for (const c of pool.clients) {
    assert.equal(c.claim, null);
    assert.equal(c.transaction, false);
    assert.equal(c.role, "backend");
    assert.equal(c.released, true);
    assert.equal(c.releaseError, undefined);
  }
});

test("invalid, forged, revoked, anonymous, or missing bearer headers never acquire a connection", async () => {
  const pool = mockPool();
  const reader = gateway(pool, async claims => claims.userId === USER_A && claims.sessionId === SESSION_A);
  assert.equal(await reader(undefined), null);
  assert.equal(await reader("Bearer fake.jwt.payload"), null);
  assert.equal(await reader(await signed(USER_B, SESSION_B)), null);
  assert.equal(pool.clients.length, 0);
  const broken = await signed(USER_A, SESSION_A);
  const fields = broken.split(".");
  fields[1] = "invalid";
  assert.equal(await reader(fields.join(".")), null);
  assert.equal(pool.clients.length, 0);
});

test("failed query triggers rollback, discards the pooled connection and returns no data", async () => {
  const pool = mockPool({ failAt: "from firstcert_private.lesson_reviews" });
  const reader = gateway(pool);
  await assert.rejects(reader(await signed(USER_A, SESSION_A)), /synthetic database read error/);
  const c = pool.clients[0];
  assert.deepEqual(c.trace.slice(-2).map(x => x.sql), [
    "ROLLBACK",
  ].length === 2 ? [] : [c.trace.at(-2).sql,"ROLLBACK"]);
  assert.equal(c.trace.at(-1).sql, "ROLLBACK");
  assert.ok(c.releaseError instanceof Error);
  assert.equal(c.released, true);
  assert.equal(c.claim, null);
  assert.equal(c.role, "backend");
});

test("if database unexpectedly returns a different owner, reject and discard connection", async () => {
  const pool = mockPool({ wrongOwner: true });
  const reader = gateway(pool);
  await assert.rejects(reader(await signed(USER_A, SESSION_A)), /invariant failed/);
  const c = pool.clients[0];
  assert.equal(c.trace.at(-1).sql, "ROLLBACK");
  assert.ok(c.releaseError instanceof Error);
  assert.equal(c.released, true);
});

test("trusted pool and session verifier must both be present", () => {
  assert.throws(() => gatewayLib.createLearnerReadGateway({
    projectRef: PROJECT, keyResolver: keys, isActiveSession: async () => true,
  }), /trusted exclusive-connection pool/);
  assert.throws(() => gatewayLib.createLearnerReadGateway({
    pool: mockPool(), projectRef: PROJECT, keyResolver: keys,
  }), /session-liveness/);
  const content = readFileSync("lib/learner/read-gateway.ts", "utf8");
  assert.match(content, /BEGIN TRANSACTION READ ONLY/);
  assert.match(content, /SET LOCAL ROLE firstcert_learner_reader/);
  assert.match(content, /set_config\('request.jwt.claim.sub', \$1, true\)/);
  assert.doesNotMatch(content, /request\.headers.*userId|localStorage|service_role|INSERT INTO|UPDATE firstcert_private/);
});
