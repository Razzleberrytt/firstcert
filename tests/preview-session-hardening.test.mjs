import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import * as crypto from "node:crypto";
import ts from "typescript";

function loadTs(path, imports = {}) {
  const compiled = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", compiled)(
    (name) => {
      if (!Object.hasOwn(imports, name)) throw new Error("Unexpected import: " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}

test("new reviewer sessions are unpredictable, signed and isolated from other sessions", () => {
  const auth = loadTs("lib/course/preview-auth.ts", { "node:crypto": crypto });
  const previous = {
    FIRSTCERT_COURSE_PREVIEW_ENABLED: process.env.FIRSTCERT_COURSE_PREVIEW_ENABLED,
    FIRSTCERT_COURSE_PREVIEW_PASSWORD: process.env.FIRSTCERT_COURSE_PREVIEW_PASSWORD,
    FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET: process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET,
  };
  try {
    process.env.FIRSTCERT_COURSE_PREVIEW_ENABLED = "true";
    process.env.FIRSTCERT_COURSE_PREVIEW_PASSWORD = "synthetic-reviewer-password-123456";
    process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET = "synthetic-only-hmac-signing-secret-1234567890";
    assert.equal(auth.coursePreviewReady(), true);
    const sessions = Array.from({ length: 12 }, () => auth.createPreviewSession());
    assert.equal(new Set(sessions).size, 12, "All logins must be unique even inside one millisecond");
    for (const token of sessions) {
      assert.match(token, /^\d{13}\.[0-9a-f]{32}\.[0-9a-f]{64}$/);
      assert.equal(auth.validPreviewSession(token), true);
    }
    const [exp, nonce, mac] = sessions[0].split(".");
    const flippedNonce = (nonce[0] === "a" ? "b" : "a") + nonce.slice(1);
    assert.equal(auth.validPreviewSession(exp + "." + flippedNonce + "." + mac), false);
    const flippedMac = (mac[0] === "a" ? "b" : "a") + mac.slice(1);
    assert.equal(auth.validPreviewSession(exp + "." + nonce + "." + flippedMac), false);
    assert.equal(auth.validPreviewSession(exp + "." + nonce), false, "Old deterministic token format is obsolete");
    assert.equal(auth.validPreviewSession((Date.now() - 2000) + "." + nonce + "." + mac), false);
    assert.equal(auth.validPreviewSession((Date.now() + 9 * 60 * 60 * 1000) + "." + nonce + "." + mac), false);
    process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET = "a-newly-rotated-synthetic-server-signing-secret-456";
    assert.equal(auth.validPreviewSession(sessions[0]), false);
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

test("global, per-instance login throttle counts only failed attempts and expires cleanly", () => {
  const throttleMod = loadTs("lib/course/preview-login-throttle.ts");
  const lock = new throttleMod.PreviewLoginThrottle(3, 10_000);
  assert.equal(lock.retryAfterSeconds(1000), 0);
  lock.recordFailure(1000);
  lock.recordFailure(2000);
  assert.equal(lock.retryAfterSeconds(2000), 0);
  lock.recordFailure(3000);
  assert.equal(lock.retryAfterSeconds(3000), 8);
  assert.equal(lock.retryAfterSeconds(10999), 1);
  assert.equal(lock.retryAfterSeconds(11000), 0);
  lock.recordFailure(11000);
  lock.resetAfterSuccess();
  assert.equal(lock.retryAfterSeconds(11000), 0);
  assert.equal(throttleMod.PREVIEW_LOGIN_FAILURE_LIMIT, 12);
  assert.equal(throttleMod.PREVIEW_LOGIN_WINDOW_MS, 300_000);
  assert.throws(() => new throttleMod.PreviewLoginThrottle(0, 1000));
  assert.throws(() => new throttleMod.PreviewLoginThrottle(2, 100));
});

test("logout has scoped HttpOnly cookie clearing and cannot be used cross-origin", () => {
  const logout = readFileSync("app/course-preview/api/session/route.ts", "utf8");
  const login = readFileSync("app/api/course-preview/session/route.ts", "utf8");
  const page = readFileSync("app/course-preview/page.tsx", "utf8");
  const control = readFileSync("app/course-preview/PreviewSignOut.tsx", "utf8");
  assert.match(login, /previewLoginThrottle\.retryAfterSeconds\(\)/);
  assert.match(login, /previewLoginThrottle\.recordFailure\(\)/);
  assert.match(login, /previewLoginThrottle\.resetAfterSuccess\(\)/);
  assert.match(login, /"Retry-After"/);
  assert.match(logout, /if \(!coursePreviewReady\(\)\) return reply\(404/);
  assert.match(logout, /if \(!sameOriginRequest\(request\)\) return reply\(403/);
  assert.match(logout, /response\.cookies\.set\(PREVIEW_COOKIE_NAME/);
  assert.match(logout, /response\.cookies\.set\(PREVIEW_PRACTICE_COOKIE_NAME/);
  assert.match(logout, /maxAge: 0/g);
  assert.match(logout, /httpOnly: true/g);
  assert.match(logout, /path: "\/course-preview"/);
  assert.match(logout, /path: "\/course-preview\/api\/practice"/);
  assert.match(page, /unlocked && <PreviewSignOut \/>/);
  assert.match(control, /method: "DELETE"/);
  assert.match(control, /"\/course-preview\/api\/session"/);
  assert.match(control, /editorial notes and draft lesson reviews remain/);
  assert.doesNotMatch(logout, /issueCertificate|deleteLearner|clearAllStudentRecords|submitRoster/);
});
