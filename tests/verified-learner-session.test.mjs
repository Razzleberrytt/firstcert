import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import {
  createLocalJWKSet, exportJWK, generateKeyPair, SignJWT,
} from "jose";

function loadTypescript(path, imports) {
  const source = readFileSync(path, "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const holder = { exports: {} };
  new Function("require", "module", "exports", js)(
    name => {
      if (name !== "jose") throw new Error("Unexpected imported module: " + name);
      return imports;
    },
    holder, holder.exports,
  );
  return holder.exports;
}
const lib = loadTypescript("lib/learner/verified-session.ts", await import("jose"));
const PROJECT = "abcdefghijklmnopqrst";
const ISSUER = "https://" + PROJECT + ".supabase.co/auth/v1";
const USER = "00000000-0000-4000-8000-000000000001";
const OTHER = "00000000-0000-4000-8000-000000000002";
const SESSION = "10000000-0000-4000-8000-000000000001";
const OTHER_SESSION = "10000000-0000-4000-8000-000000000002";
const { privateKey, publicKey } = await generateKeyPair("ES256");
const publicJwk = { ...await exportJWK(publicKey), kid: "synthetic-key-1", alg: "ES256", use: "sig" };
const keys = createLocalJWKSet({ keys: [publicJwk] });
const now = () => Math.floor(Date.now() / 1000);

async function token({
  data = {}, header = {}, issuer = ISSUER, audience = "authenticated",
  issuedAt = now(), expiresAt = now() + 900, signingKey = privateKey,
} = {}) {
  const payload = {
    sub: USER, role: "authenticated", is_anonymous: false,
    session_id: SESSION,
    ...data,
  };
  const signed = new SignJWT(payload)
    .setProtectedHeader({ alg: "ES256", kid: "synthetic-key-1", typ: "JWT", ...header })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt(issuedAt)
    .setExpirationTime(expiresAt);
  return signed.sign(signingKey);
}
function verifier({ active = async claims => claims.userId === USER && claims.sessionId === SESSION,
  keyResolver = keys, projectRef = PROJECT } = {}) {
  return lib.createLearnerTokenVerifier({ projectRef, keyResolver, isActiveSession: active });
}

test("accepts a real cryptographically verified synthetic ES256 token only with active session", async () => {
  const verify = verifier();
  const jwt = await token();
  const result = await verify("Bearer " + jwt);
  assert.equal(result.userId, USER);
  assert.equal(result.sessionId, SESSION);
  assert.equal(typeof result.issuedAt, "number");
  assert.equal(typeof result.expiresAt, "number");
  assert.equal(Object.isFrozen(result), true);
  // The learner's role and identity come from verified signature, not metadata.
  const withForgedUserMetadata = await token({
    data: {
      user_metadata: { role: "service_role", user_id: OTHER },
      app_metadata: { fabricated: true },
    },
  });
  assert.equal((await verify("Bearer " + withForgedUserMetadata)).userId, USER);
});

test("rejects token forgery, wrong signing key and unsupported signature algorithm", async () => {
  const verify = verifier();
  const valid = await token();
  const [head, body, signature] = valid.split(".");
  const forged = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  forged.sub = OTHER;
  const changed = Buffer.from(JSON.stringify(forged)).toString("base64url");
  assert.equal(await verify("Bearer " + head + "." + changed + "." + signature), null);
  const attacker = await generateKeyPair("ES256");
  assert.equal(await verify("Bearer " + await token({ signingKey: attacker.privateKey })), null);
  const hs256 = await new SignJWT({ sub: USER, role: "authenticated", is_anonymous: false, session_id: SESSION })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(ISSUER).setAudience("authenticated").setIssuedAt().setExpirationTime("15m")
    .sign(new TextEncoder().encode("synthetic-test-secret-not-for-real-use"));
  assert.equal(await verify("Bearer " + hs256), null);
  assert.equal(await verify("Bearer " + await token({ header: { typ: "NOT-JWT" } })), null);
});

test("enforces exact Supabase issuer, audience, role, subjects and anonymous policy", async () => {
  const verify = verifier();
  for (const jwt of [
    await token({ issuer: "https://untrusted.example/auth/v1" }),
    await token({ audience: "other-app" }),
    await token({ data: { role: "service_role" } }),
    await token({ data: { role: "anon" } }),
    await token({ data: { is_anonymous: true } }),
    await token({ data: { is_anonymous: null } }),
    await token({ data: { sub: "not-a-uuid" } }),
    await token({ data: { session_id: "anything" } }),
    await token({ data: { session_id: null } }),
    await token({ data: { sub: OTHER, session_id: OTHER_SESSION } }),
  ]) assert.equal(await verify("Bearer " + jwt), null);
});

test("denies expired, future, over-age or structurally invalid bearer tokens", async () => {
  const verify = verifier();
  for (const jwt of [
    await token({ issuedAt: now() - 3600, expiresAt: now() - 300 }),
    await token({ issuedAt: now() + 300, expiresAt: now() + 800 }),
    await token({ issuedAt: now() - 4 * 3600, expiresAt: now() + 1000 }),
    await token({ issuedAt: now() + 100, expiresAt: now() + 100 }),
  ]) assert.equal(await verify("Bearer " + jwt), null);
  const valid = await token();
  for (const header of [
    null, undefined, "", valid, "Basic " + valid, "bearer " + valid,
    "Bearer " + valid + " extra", "Bearer invalid.jwt", "Bearer " + "A".repeat(9000),
    ["Bearer " + valid],
  ]) assert.equal(await verify(header), null);
});

test("fails closed for revoked/mismatched sessions or session-check outages", async () => {
  const valid = await token();
  let calls = 0;
  const denies = verifier({ active: async () => { calls++; return false; } });
  assert.equal(await denies("Bearer " + valid), null);
  assert.equal(calls, 1);
  const outage = verifier({ active: async () => { throw new Error("test-only offline provider"); } });
  assert.equal(await outage("Bearer " + valid), null);
  const incorrect = verifier({
    active: async ({ userId, sessionId }) => userId === USER && sessionId === OTHER_SESSION,
  });
  assert.equal(await incorrect("Bearer " + valid), null);
  assert.throws(() => lib.createLearnerTokenVerifier({ projectRef: PROJECT, keyResolver: keys }),
    /session-liveness/);
});

test("JWKS source is project-derived, never caller-supplied or a user_metadata key", () => {
  for (const value of [
    "https://evil.example", "../internal", "localhost", "", "evil.example/jwks",
    "abcdefghijklmnopqrst@127.0.0.1",
  ]) {
    assert.throws(() => lib.supabasePublicSigningKeys(value), /Invalid trusted/);
    assert.throws(() => verifier({ projectRef: value }), /Trusted project/);
  }
  assert.equal(typeof lib.supabasePublicSigningKeys(PROJECT), "function");
  const source = readFileSync("lib/learner/verified-session.ts", "utf8");
  assert.match(source, /createRemoteJWKSet/);
  assert.match(source, /jwtVerify/);
  assert.match(source, /maxTokenAge: "2h"/);
  assert.match(source, /payload\.is_anonymous !== false/);
  assert.match(source, /isActiveSession\(claim\)/);
  assert.doesNotMatch(source, /signingSecret|verify\(.*user_metadata|api\/enroll|service_role.*grant/);
  assert.doesNotMatch(readFileSync("app/page.tsx", "utf8"), /signup|login\/learner/);
});

test("accepts properly verified synthetic RS256 signatures from pinned issuer keys", async () => {
  const rsa = await generateKeyPair("RS256", { modulusLength: 2048 });
  const jwk = { ...await exportJWK(rsa.publicKey), kid: "rsa-synthetic-1", alg: "RS256", use: "sig" };
  const rsaKeys = createLocalJWKSet({ keys: [jwk] });
  const verified = verifier({ keyResolver: rsaKeys });
  const jwt = await token({
    header: { alg: "RS256", kid: "rsa-synthetic-1" },
    signingKey: rsa.privateKey,
  });
  assert.equal((await verified("Bearer " + jwt)).userId, USER);
  assert.equal(await verifier()("Bearer " + jwt), null);
});
