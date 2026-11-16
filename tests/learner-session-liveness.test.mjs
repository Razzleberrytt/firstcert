import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";

function loadTs(file, imports) {
  const js = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const holder = { exports: {} };
  new Function("require", "module", "exports", js)(
    name => {
      if (!Object.hasOwn(imports, name)) throw new Error("Unexpected module " + name);
      return imports[name];
    }, holder, holder.exports,
  );
  return holder.exports;
}
const auth = loadTs("lib/learner/verified-session.ts", { jose: await import("jose") });
const gateway = loadTs("lib/learner/read-gateway.ts", { "./verified-session": auth });
const liveness = loadTs("lib/learner/session-liveness.ts", { "./read-gateway": gateway });
const projectRef = "abcdefghijklmnopqrst";
const A = "00000000-0000-4000-8000-000000000001";
const B = "00000000-0000-4000-8000-000000000002";
const sessionA = "30000000-0000-4000-8000-000000000001";
const sessionB = "30000000-0000-4000-8000-000000000002";
const enrollA = "20000000-0000-4000-8000-000000000001";
const enrollB = "20000000-0000-4000-8000-000000000002";
const { publicKey, privateKey } = await generateKeyPair("ES256");
const jwk = { ...await exportJWK(publicKey), kid: "test-only", use: "sig", alg: "ES256" };
const keys = createLocalJWKSet({ keys: [jwk] });
async function signed(userId, sessionId) {
  return "Bearer " + await new SignJWT({
    sub: userId, session_id: sessionId, role: "authenticated", is_anonymous: false,
  }).setProtectedHeader({ alg: "ES256", kid: "test-only", typ: "JWT" })
    .setIssuer("https://" + projectRef + ".supabase.co/auth/v1")
    .setAudience("authenticated").setIssuedAt().setExpirationTime("15m").sign(privateKey);
}
const fixtures = new Map([
  [sessionA, { userId: A, notAfter: null }],
  [sessionB, { userId: B, notAfter: Date.now() + 3600_000 }],
]);

function sessionPool({ failOn = "", throwOnConnect = false, booleanAsString = false } = {}) {
  const records = [];
  return {
    records,
    async connect() {
      if (throwOnConnect) throw new Error("Synthetic disconnected Auth DB");
      const state = { sql: [], role: "backend", inTransaction: false, released: false,
        discarded: undefined };
      records.push(state);
      return {
        async query(sql, args = []) {
          state.sql.push({ sql, args });
          if (sql === "BEGIN TRANSACTION READ ONLY") {
            assert.equal(state.inTransaction, false);
            state.inTransaction = true;
            return { rows: [] };
          }
          if (sql === "SET LOCAL ROLE firstcert_auth_session_reader") {
            assert.equal(state.inTransaction, true);
            state.role = "firstcert_auth_session_reader";
            if (failOn === "role") throw new Error("Synthetic role failure");
            return { rows: [] };
          }
          if (sql === "COMMIT" || sql === "ROLLBACK") {
            assert.equal(state.inTransaction, true);
            state.inTransaction = false;
            state.role = "backend";
            return { rows: [] };
          }
          assert.equal(state.inTransaction, true);
          assert.equal(state.role, "firstcert_auth_session_reader");
          assert.match(sql, /from auth\.sessions s/);
          assert.match(sql, /s\.id = \$1::uuid/);
          assert.match(sql, /s\.user_id = \$2::uuid/);
          assert.match(sql, /s\.not_after is null or s\.not_after > statement_timestamp\(\)/);
          assert.equal(args.length, 2);
          if (failOn === "query") throw new Error("Synthetic SELECT failure");
          const row = fixtures.get(args[0]);
          const active = !!row && row.userId === args[1] &&
            (row.notAfter === null || row.notAfter > Date.now());
          return { rows: [{ active: booleanAsString ? (active ? "t" : "f") : active }] };
        },
        release(error) {
          assert.equal(state.released, false);
          state.released = true;
          state.discarded = error;
        },
      };
    },
  };
}

function learnerPool() {
  const records = [];
  return {
    records,
    async connect() {
      const state = { sql: [], claim: null, role: "backend", transaction: false, released: false };
      records.push(state);
      return {
        async query(sql, args = []) {
          state.sql.push(sql);
          if (sql === "BEGIN TRANSACTION READ ONLY") {
            state.transaction = true;
            return { rows: [] };
          }
          if (sql === "SET LOCAL ROLE firstcert_learner_reader") {
            assert.equal(state.transaction, true);
            state.role = "firstcert_learner_reader";
            return { rows: [] };
          }
          if (sql === "select set_config('request.jwt.claim.sub', $1, true)") {
            assert.equal(state.role, "firstcert_learner_reader");
            state.claim = args[0];
            return { rows: [] };
          }
          if (sql === "ROLLBACK" || sql === "COMMIT") {
            state.transaction = false; state.role = "backend"; state.claim = null;
            return { rows: [] };
          }
          assert.equal(state.transaction, true);
          assert.equal(state.role, "firstcert_learner_reader");
          assert.deepEqual(args, [state.claim]);
          const user = state.claim;
          const enrollmentId = user === A ? enrollA : enrollB;
          if (sql.includes("from firstcert_private.learner_accounts")) return {
            rows: [{ userId: user, state: "draft", createdAt: "2026-11-16" }],
          };
          if (sql.includes("from firstcert_private.enrollments")) return {
            rows: [{ id: enrollmentId, learnerId: user, state: "draft",
              courseVersion: "ci-draft", startedAt: null, createdAt: "2026-11-16",
              updatedAt: "2026-11-16" }],
          };
          if (sql.includes("from firstcert_private.lesson_reviews")) return {
            rows: [{ enrollmentId, lessonId: "sample", source: "verified_server_session",
              reviewedAt: "2026-11-16" }],
          };
          throw new Error("Unknown learner SQL");
        },
        release(error) {
          assert.equal(error, undefined);
          state.released = true;
        },
      };
    },
  };
}

function combined(authPool, recordPool) {
  return gateway.createLearnerReadGateway({
    pool: recordPool,
    projectRef, keyResolver: keys,
    isActiveSession: liveness.createPostgresActiveSessionCheck(authPool),
  });
}

test("signed real ES256 token passes separate live-session lookup and learner RLS gateway", async () => {
  const authDb = sessionPool(), learnerDb = learnerPool();
  const reader = combined(authDb, learnerDb);
  const a = await reader(await signed(A, sessionA));
  const b = await reader(await signed(B, sessionB));
  assert.equal(a.account.userId, A);
  assert.equal(b.account.userId, B);
  assert.equal(a.enrollments[0].id, enrollA);
  assert.equal(b.enrollments[0].id, enrollB);
  assert.equal(authDb.records.length, 2);
  assert.equal(learnerDb.records.length, 2);
  for (const c of authDb.records) {
    assert.equal(c.sql[0].sql, "BEGIN TRANSACTION READ ONLY");
    assert.equal(c.sql[1].sql, "SET LOCAL ROLE firstcert_auth_session_reader");
    assert.equal(c.sql.at(-1).sql, "COMMIT");
    assert.equal(c.role, "backend");
    assert.equal(c.released, true);
    assert.equal(c.discarded, undefined);
  }
  for (const c of learnerDb.records) {
    assert.equal(c.sql[0], "BEGIN TRANSACTION READ ONLY");
    assert.equal(c.sql[1], "SET LOCAL ROLE firstcert_learner_reader");
    assert.equal(c.sql.at(-1), "COMMIT");
    assert.equal(c.claim, null);
    assert.equal(c.role, "backend");
    assert.equal(c.released, true);
  }
});

test("revoked, expired, mismatched or unknown session never reaches learner-data pool", async () => {
  const authDb = sessionPool(), learnerDb = learnerPool();
  const reader = combined(authDb, learnerDb);
  assert.equal(await reader(await signed(B, sessionA)), null);
  assert.equal(await reader(await signed(A, "30000000-0000-4000-8000-000000000099")), null);
  fixtures.set("30000000-0000-4000-8000-000000000010",
    { userId: A, notAfter: Date.now() - 1000 });
  try {
    assert.equal(await reader(await signed(A, "30000000-0000-4000-8000-000000000010")), null);
    fixtures.delete(sessionA);
    assert.equal(await reader(await signed(A, sessionA)), null);
  } finally {
    fixtures.set(sessionA, { userId: A, notAfter: null });
    fixtures.delete("30000000-0000-4000-8000-000000000010");
  }
  assert.equal(learnerDb.records.length, 0);
  assert.equal(authDb.records.length, 4);
});

test("invalid cryptographic signature cannot even call the active-session pool", async () => {
  const authDb = sessionPool(), learnerDb = learnerPool();
  const reader = combined(authDb, learnerDb);
  const valid = await signed(A, sessionA);
  const parts = valid.split(".");
  parts[1] = "invalid";
  assert.equal(await reader(parts.join(".")), null);
  assert.equal(await reader("Bearer fake.data.token"), null);
  assert.equal(authDb.records.length, 0);
  assert.equal(learnerDb.records.length, 0);
});

test("Auth DB outage and failed SQL discard connection and deny all data", async () => {
  for (const opts of [
    { throwOnConnect: true }, { failOn: "role" }, { failOn: "query" },
    { booleanAsString: true },
  ]) {
    const authDb = sessionPool(opts), learnerDb = learnerPool();
    const reader = combined(authDb, learnerDb);
    assert.equal(await reader(await signed(A, sessionA)), null);
    assert.equal(learnerDb.records.length, 0);
    if (authDb.records.length) {
      const r = authDb.records[0];
      assert.equal(r.released, true);
      if (opts.failOn) {
        assert.equal(r.sql.at(-1).sql, "ROLLBACK");
        assert.ok(r.discarded instanceof Error);
      } else {
        assert.equal(r.sql.at(-1).sql, "COMMIT");
        assert.equal(r.discarded, undefined);
      }
    }
  }
});

test("liveness checker rejects invalid identities without allocating SQL connection", async () => {
  const db = sessionPool();
  const check = liveness.createPostgresActiveSessionCheck(db);
  for (const [userId, sessionId] of [
    ["not-uuid", sessionA], [A, "not-uuid"], ["", sessionA],
    [A, "30000000-0000-4000-8000-000000000001' OR TRUE --"],
  ]) assert.equal(await check({ userId, sessionId }), false);
  assert.equal(db.records.length, 0);
  assert.throws(() => liveness.createPostgresActiveSessionCheck(null),
    /trusted private Auth session connection pool/);
});
