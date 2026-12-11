import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import ts from "typescript";

const PREVIEW_PASSWORD = "ci-reviewer-password-that-is-not-a-real-secret";
const PREVIEW_SECRET = "ci-only-synthetic-hmac-secret-never-used-on-a-real-host-12345";

function loadTs(path, imports = {}) {
  const output = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", output)(
    (name) => {
      if (!Object.hasOwn(imports, name)) throw new Error("Unexpected import: " + name);
      return imports[name];
    },
    loaded, loaded.exports,
  );
  return loaded.exports;
}

const curriculum = loadTs("lib/course/curriculum.ts");
const practice = loadTs("lib/course/practice-exam.ts", { "./curriculum": curriculum });

async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  if (!address || typeof address === "string") throw Error("Missing local test port");
  const port = address.port;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function startServer(enabled) {
  const port = await freePort();
  const base = "http://127.0.0.1:" + port;
  const env = {
    ...process.env,
    NODE_ENV: "production",
    FIRSTCERT_COURSE_PREVIEW_ENABLED: String(enabled),
    FIRSTCERT_COURSE_PREVIEW_PASSWORD: PREVIEW_PASSWORD,
    FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET: PREVIEW_SECRET,
    FIRSTCERT_FORM_ENABLED: "false",
  };
  const child = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port),
  ], { env, stdio: ["ignore", "pipe", "pipe"] });
  let recentLog = "";
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", (chunk) => {
      recentLog = (recentLog + chunk.toString("utf8")).slice(-3500);
    });
  }
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) break;
    try {
      const response = await fetch(base + "/", { signal: AbortSignal.timeout(1500) });
      if (response.status < 500) {
        ready = true;
        break;
      }
    } catch { /* next is still binding its listening socket */ }
    await delay(250);
  }
  if (!ready) {
    child.kill("SIGTERM");
    throw new Error("Next.js production server failed to start: " + recentLog);
  }
  return { child, base };
}

async function stopServer(child) {
  if (child.exitCode !== null) return;
  child.kill("SIGTERM");
  const exited = once(child, "exit");
  await Promise.race([exited, delay(3000)]);
  if (child.exitCode === null) child.kill("SIGKILL");
}

function sessionCookie(response) {
  const value = response.headers.get("set-cookie")?.split(";")[0];
  assert.ok(value?.startsWith("firstcert_course_preview="), "missing httpOnly reviewer session");
  return value;
}

function practiceCookie(response) {
  const value = response.headers.get("set-cookie")?.split(";")[0];
  assert.ok(value?.startsWith("firstcert_practice_demo="), "missing signed attempt state");
  return value;
}

async function request(base, path, config = {}) {
  return fetch(base + path, { redirect: "manual", cache: "no-store", ...config });
}

async function disabledGateSmoke() {
  const { child, base } = await startServer(false);
  try {
    for (const path of [
      "/course-preview", "/course-preview/manual", "/course-preview/lab", "/course-preview/audit", "/course-preview/rehearsal", "/course-preview/id-lab",
      "/course-preview/api/practice",
    ]) {
      const response = await request(base, path);
      assert.equal(response.status, 404, path + " must be inaccessible without opt-in");
    }
    const login = await request(base, "/api/course-preview/session", {
      method: "POST", headers: { "Origin": base, "Content-Type": "application/json" },
      body: JSON.stringify({ password: PREVIEW_PASSWORD }),
    });
    assert.equal(login.status, 404);
    const logout = await request(base, "/course-preview/api/session", {
      method: "DELETE", headers: { Origin: base },
    });
    assert.equal(logout.status, 404);
    console.log("PASS: every private page and endpoint is closed by default");
  } finally {
    await stopServer(child);
  }
}

async function gatedCourseSmoke() {
  const { child, base } = await startServer(true);
  const jsonHeaders = { "Origin": base, "Content-Type": "application/json" };
  try {
    const locked = await request(base, "/course-preview");
    assert.equal(locked.status, 200);
    const lockedHtml = await locked.text();
    assert.match(lockedHtml, /Private course studio/i);
    assert.doesNotMatch(lockedHtml, /40-question practice knowledge check/i);

    for (const path of ["/course-preview/manual", "/course-preview/lab", "/course-preview/audit", "/course-preview/rehearsal", "/course-preview/id-lab"]) {
      assert.equal((await request(base, path)).status, 404, "unlocked? " + path);
    }
    assert.equal((await request(base, "/course-preview/api/practice")).status, 401);

    const wrong = await request(base, "/api/course-preview/session", {
      method: "POST", headers: jsonHeaders, body: JSON.stringify({ password: "incorrect-password" }),
    });
    assert.equal(wrong.status, 403);
    const wrongOrigin = await request(base, "/api/course-preview/session", {
      method: "POST", headers: { ...jsonHeaders, Origin: "https://outside.example" },
      body: JSON.stringify({ password: PREVIEW_PASSWORD }),
    });
    assert.equal(wrongOrigin.status, 403);
    const malformed = await request(base, "/api/course-preview/session", {
      method: "POST", headers: { Origin: base, "Content-Type": "text/plain" },
      body: PREVIEW_PASSWORD,
    });
    assert.equal(malformed.status, 415);

    const authorized = await request(base, "/api/course-preview/session", {
      method: "POST", headers: jsonHeaders, body: JSON.stringify({ password: PREVIEW_PASSWORD }),
    });
    assert.equal(authorized.status, 200);
    assert.match(authorized.headers.get("set-cookie") || "", /HttpOnly/i);
    const auth = sessionCookie(authorized);
    assert.match(auth, /^firstcert_course_preview=\d{13}\.[0-9a-f]{32}\.[0-9a-f]{64}$/);

    const secondLogin = await request(base, "/api/course-preview/session", {
      method: "POST", headers: jsonHeaders, body: JSON.stringify({ password: PREVIEW_PASSWORD }),
    });
    assert.equal(secondLogin.status, 200);
    assert.notEqual(sessionCookie(secondLogin), auth, "new logins must use unique signed nonce tokens");

    const player = await request(base, "/course-preview", { headers: { Cookie: auth } });
    assert.equal(player.status, 200);
    const playerHtml = await player.text();
    assert.match(playerHtml, /Tennessee responsible alcohol service/i);
    assert.match(playerHtml, /aria-label="Selected draft course content"/i);
    assert.match(playerHtml, /Skip to course content/i);
    assert.match(playerHtml, /href="#course-main"/i);
    assert.match(playerHtml, /id="course-main"/i);
    assert.match(playerHtml, /class="course-focus-heading"/i);
    assert.doesNotMatch(playerHtml, /class="course-content" aria-live=/i);
    for (const path of ["/course-preview/manual", "/course-preview/lab", "/course-preview/audit", "/course-preview/rehearsal", "/course-preview/id-lab"]) {
      assert.equal((await request(base, path, { headers: { Cookie: auth } })).status, 200, path);
    }

    const auditPage = await request(base, "/course-preview/audit", { headers: { Cookie: auth } });
    assert.equal(auditPage.status, 200);
    const auditHtml = await auditPage.text();
    assert.match(auditHtml, /Course editorial audit/i);
    assert.match(auditHtml, /Not TABC approved/i);
    assert.match(auditHtml, /Topic-to-lesson crosswalk/i);
    assert.match(auditHtml, /Skill and assessment blueprint/i);
    assert.match(auditHtml, /40-question source trace and editorial exceptions/i);
    assert.match(auditHtml, /Practice item-quality review/i);
    assert.match(auditHtml, /Human item-quality review remains incomplete/i);
    assert.match(auditHtml, /Original weakness:/i);
    assert.match(auditHtml, /unchanged in this pass/i);
    assert.match(auditHtml, /Conflicting current official guidance/i);
    assert.match(auditHtml, /Two years/i);
    assert.match(auditHtml, /REVIEW HOLD/i);
    assert.ok(auditHtml.includes("https://www.tn.gov/abc/permitting/server.html"));
    assert.match(auditHtml, /No answer-key exposure/i);
    assert.doesNotMatch(auditHtml, /No linked quiz questions/i);
    assert.match(auditHtml, /Multiple linked questions/i);
    assert.match(auditHtml, /No psychometric validation/i);
    const manualPage = await request(base, "/course-preview/manual", { headers: { Cookie: auth } });
    const manualHtml = await manualPage.text();
    assert.match(manualHtml, /14 observable skill rehearsals/i);
    assert.doesNotMatch(manualHtml, /None — assessment coverage gap/i);
    assert.match(manualHtml, /Related noncredit quiz items/i);
    assert.match(auditHtml, /Not TABC approved/i);

    const rehearsalPage = await request(base, "/course-preview/rehearsal", { headers: { Cookie: auth } });
    assert.equal(rehearsalPage.status, 200);
    const rehearsalHtml = await rehearsalPage.text();
    assert.match(rehearsalHtml, /Facilitator rehearsal timer/i);
    assert.match(rehearsalHtml, /not a state-recognized attendance system/i);

    const idLabPage = await request(base, "/course-preview/id-lab", { headers: { Cookie: auth } });
    assert.equal(idLabPage.status, 200);
    const idLabHtml = await idLabPage.text();
    assert.match(idLabHtml, /Identification decision practice/i);
    assert.match(idLabHtml, /TRAINING ONLY/i);
    assert.match(idLabHtml, /NOT GOVERNMENT ID/i);

    const firstState = await request(base, "/course-preview/api/practice", {
      headers: { Cookie: auth },
    });
    assert.equal(firstState.status, 200);
    const initialState = await firstState.json();
    assert.deepEqual(initialState.attempts, []);
    assert.equal(Object.hasOwn(initialState, "review"), false, "the answer key must not appear before grading");

    const answerBank = practice.PRACTICE_QUESTIONS;
    assert.equal(answerBank.length, 40);
    const correct = Object.fromEntries(answerBank.map((q) => [q.id, q.correctIndex]));
    const incorrect = Object.fromEntries(answerBank.map((q) => [q.id, (q.correctIndex + 1) % q.options.length]));
    assert.equal((await request(base, "/course-preview/api/practice", {
      method: "POST", headers: { ...jsonHeaders, Cookie: auth },
      body: JSON.stringify({ answers: { ...correct, invalid_key: 0 } }),
    })).status, 400, "extraneous answers must fail");

    assert.equal((await request(base, "/course-preview/api/practice", {
      method: "POST", headers: { ...jsonHeaders, Origin: "https://outside.example", Cookie: auth },
      body: JSON.stringify({ answers: correct }),
    })).status, 403);

    const first = await request(base, "/course-preview/api/practice", {
      method: "POST", headers: { ...jsonHeaders, Cookie: auth },
      body: JSON.stringify({ answers: correct }),
    });
    assert.equal(first.status, 201);
    const firstBody = await first.json();
    assert.equal(firstBody.officialCredit, false);
    assert.deepEqual([firstBody.attempt.correct, firstBody.attempt.percent, firstBody.attempt.passed], [40, 100, true]);
    assert.equal(firstBody.review.ready, true);
    assert.equal(firstBody.review.correct, 40);
    assert.equal(firstBody.review.total, 40);
    assert.equal(firstBody.review.questions.length, 40);
    assert.equal(firstBody.review.lessons.length, 8);
    assert.ok(firstBody.review.questions.every(q => q.wrongChoiceFeedback === null));
    assert.equal(firstBody.review.questions[0].correctAnswer, answerBank[0].options[answerBank[0].correctIndex]);
    const attempt1 = practiceCookie(first);
    assert.match(first.headers.get("set-cookie") || "", /HttpOnly/i);

    const second = await request(base, "/course-preview/api/practice", {
      method: "POST", headers: { ...jsonHeaders, Cookie: auth + "; " + attempt1 },
      body: JSON.stringify({ answers: incorrect }),
    });
    assert.equal(second.status, 201);
    const secondBody = await second.json();
    assert.equal(secondBody.attempt.correct, 0);
    assert.equal(secondBody.review.missed, 40);
    assert.equal(secondBody.review.questions.filter(q => !q.correct).length, 40);
    assert.equal(secondBody.review.questions.filter(q => typeof q.wrongChoiceFeedback === "string").length, 40);
    assert.match(secondBody.review.questions.find(q => q.id === "R01").wrongChoiceFeedback, /certified provider/i);
    assert.equal(secondBody.attempt.passed, false);
    assert.equal(secondBody.attempts.length, 2);
    const attempt2 = practiceCookie(second);

    const twice = await request(base, "/course-preview/api/practice", {
      headers: { Cookie: auth + "; " + attempt2 },
    });
    assert.equal(twice.status, 200);
    const history = await twice.json();
    assert.equal(history.attempts.length, 2);
    assert.equal(history.review, undefined);
    assert.equal(history.questions, undefined);

    // A signed receipt is scoped to the reviewer nonce, not just a password.
    const otherAuth = sessionCookie(secondLogin);
    const otherHistory = await request(base, "/course-preview/api/practice", {
      headers: { Cookie: otherAuth + "; " + attempt2 },
    });
    assert.equal(otherHistory.status, 200);
    assert.deepEqual((await otherHistory.json()).attempts, [], "foreign receipt must not reveal attempts");

    // Change the signature without changing the receipt's encoded payload.
    const tampered = attempt2.slice(0, -1) + (attempt2.endsWith("0") ? "1" : "0");
    const tamperedHistory = await request(base, "/course-preview/api/practice", {
      headers: { Cookie: auth + "; " + tampered },
    });
    assert.equal(tamperedHistory.status, 200);
    assert.deepEqual((await tamperedHistory.json()).attempts, [], "tampered receipt must not be trusted");

    const foreignReset = await request(base, "/course-preview/api/practice", {
      method: "DELETE", headers: { Origin: "https://outside.example", Cookie: auth + "; " + attempt2 },
    });
    assert.equal(foreignReset.status, 403);
    assert.equal(foreignReset.headers.get("set-cookie"), null);
    const anonymousReset = await request(base, "/course-preview/api/practice", {
      method: "DELETE", headers: { Origin: base, Cookie: attempt2 },
    });
    assert.equal(anonymousReset.status, 401);
    assert.equal(anonymousReset.headers.get("set-cookie"), null);
    assert.match(twice.headers.get("cache-control") || "", /no-store/i);
    assert.match(second.headers.get("cache-control") || "", /no-store/i);


    const third = await request(base, "/course-preview/api/practice", {
      method: "POST", headers: { ...jsonHeaders, Cookie: auth + "; " + attempt2 },
      body: JSON.stringify({ answers: correct }),
    });
    assert.equal(third.status, 429, "third in-session practice attempt must be rejected");

    const reset = await request(base, "/course-preview/api/practice", {
      method: "DELETE", headers: { Origin: base, Cookie: auth + "; " + attempt2 },
    });
    assert.equal(reset.status, 200);
    assert.deepEqual(await reset.json(), { attempts: [], officialCredit: false });
    const resetCookie = reset.headers.get("set-cookie") || "";
    assert.match(resetCookie, /^firstcert_practice_demo=;/);
    assert.match(resetCookie, /Max-Age=0/i);
    assert.match(resetCookie, /Path=\/course-preview\/api\/practice(?:;|$)/i);
    assert.match(resetCookie, /HttpOnly/i);
    assert.match(resetCookie, /Secure/i);
    assert.match(resetCookie, /SameSite=Strict/i);

    const cleared = await request(base, "/course-preview/api/practice", {
      headers: { Cookie: auth },
    });
    assert.deepEqual((await cleared.json()).attempts, []);

    const crossSiteLogout = await request(base, "/course-preview/api/session", {
      method: "DELETE", headers: { Origin: "https://outside.example", Cookie: auth },
    });
    assert.equal(crossSiteLogout.status, 403);
    assert.equal(crossSiteLogout.headers.get("set-cookie"), null);

    const signout = await request(base, "/course-preview/api/session", {
      method: "DELETE", headers: { Origin: base, Cookie: auth + "; " + attempt2 },
    });
    assert.equal(signout.status, 200);
    const clearedCookies = signout.headers.getSetCookie().join(" | ");
    assert.match(clearedCookies, /firstcert_course_preview=/);
    assert.match(clearedCookies, /firstcert_practice_demo=/);
    assert.ok(clearedCookies.toLowerCase().includes("path=/course-preview;"));
    assert.ok(clearedCookies.toLowerCase().includes("path=/course-preview/api/practice;"));
    assert.equal((clearedCookies.match(/Max-Age=0/gi) || []).length, 2);
    assert.equal((clearedCookies.match(/HttpOnly/gi) || []).length, 2);
    assert.equal((await request(base, "/course-preview/manual")).status, 404);

    // Single-process throttle smoke. A successful login above reset the
    // earlier one bad-password attempt. No IP header is used for lockout.
    for (let attempt = 0; attempt < 12; attempt++) {
      const wrongAttempt = await request(base, "/api/course-preview/session", {
        method: "POST", headers: jsonHeaders, body: JSON.stringify({ password: "wrong-" + attempt }),
      });
      assert.equal(wrongAttempt.status, 403);
    }
    const throttled = await request(base, "/api/course-preview/session", {
      method: "POST", headers: jsonHeaders, body: JSON.stringify({ password: PREVIEW_PASSWORD }),
    });
    assert.equal(throttled.status, 429);
    assert.ok(Number(throttled.headers.get("retry-after")) > 0);
    assert.equal(throttled.headers.get("set-cookie"), null);
    console.log("PASS: private reviewer login, unique sessions, signed demo grades, logout cookies and per-process lockout");
  } finally {
    await stopServer(child);
  }
}

await disabledGateSmoke();
await gatedCourseSmoke();
console.log("PASS: production HTTP smoke checks (private noncredit course only)");
