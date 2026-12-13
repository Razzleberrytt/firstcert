// Real browser test of the built, gated NONCREDIT preview.
// All credentials and answers are synthetic. No actual learners or live site.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import ts from "typescript";

const dependencyRoot = process.env.FIRSTCERT_BROWSER_DEPS;
if (!dependencyRoot) throw Error("Set FIRSTCERT_BROWSER_DEPS to the isolated Playwright installation directory.");
const { chromium, firefox } = createRequire(join(resolve(dependencyRoot), "package.json"))("playwright-core");
const browserName = process.env.FIRSTCERT_BROWSER_ENGINE ?? "chromium";
if (!["chromium", "firefox"].includes(browserName)) {
  throw Error("Unsupported FIRSTCERT_BROWSER_ENGINE: " + browserName);
}
const browserType = browserName === "chromium" ? chromium : firefox;
const password = "synthetic-reviewer-" + randomBytes(16).toString("hex");
const secret = randomBytes(32).toString("hex");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function load(path, deps = {}) {
  const source = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const m = { exports: {} };
  new Function("require", "module", "exports", source)(name => {
    if (!Object.hasOwn(deps, name)) throw Error("Unexpected fixture import: " + name);
    return deps[name];
  }, m, m.exports);
  return m.exports;
}

const curriculum = load("lib/course/curriculum.ts");
const checks = load("lib/course/lesson-checks.ts", { "./curriculum": curriculum }).LESSON_CHECKS;
const bank = load("lib/course/practice-exam.ts", { "./curriculum": curriculum }).PRACTICE_QUESTIONS;

async function start() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
  const base = "http://127.0.0.1:" + port;
  const child = spawn(process.execPath, [
    "node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port),
  ], {
    env: { ...process.env, NODE_ENV: "production",
      FIRSTCERT_COURSE_PREVIEW_ENABLED: "true",
      FIRSTCERT_COURSE_PREVIEW_PASSWORD: password,
      FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET: secret,
      FIRSTCERT_FORM_ENABLED: "false",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let tail = "";
  for (const stream of [child.stdout, child.stderr]) {
    stream.on("data", chunk => { tail = (tail + chunk.toString()).slice(-3000); });
  }
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) break;
    try {
      if ((await fetch(base + "/", { signal: AbortSignal.timeout(1000) })).ok) return { child, base };
    } catch { /* Wait for the disposable localhost server. */ }
    await sleep(250);
  }
  child.kill("SIGTERM");
  throw Error("Local production server not ready: " + tail);
}

async function focused(locator, message) {
  await locator.and(locator.page().locator(":focus")).waitFor({ state: "attached", timeout: 10000 })
    .catch(() => { throw Error("Focus assertion failed: " + message); });
}
async function noOverflow(page, where) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  assert.ok(dimensions.content <= dimensions.viewport + 1,
    where + " horizontal overflow: " + JSON.stringify(dimensions));
}
async function targetSize(locator, name) {
  const box = await locator.boundingBox();
  assert.ok(box && box.width >= 43.5 && box.height >= 43.5,
    name + " should have at least a 44px touch area: " + JSON.stringify(box));
}
async function fillLesson(page, check, wrong = false) {
  const section = page.locator(".course-knowledge-check");
  for (let i = 0; i < check.questions.length; i++) {
    const q = check.questions[i];
    const selection = wrong ? (q.correctIndex + 1) % q.options.length : q.correctIndex;
    await section.getByRole("group").nth(i).getByRole("radio").nth(selection).check();
  }
  await section.getByRole("button", { name: /Review these 3 answers/ }).click();
}

const { child, base } = await start();
let browser;
try {
  console.log("Testing private preview with Playwright " + browserName);
  browser = await browserType.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.origin === base ? route.continue() : route.abort();
  });
  const locked = await page.goto(base + "/course-preview");
  assert.equal(locked.status(), 200);
  await page.getByRole("heading", { name: "Private course studio" }).waitFor();
  assert.equal(await page.locator(".course-content").count(), 0);
  assert.equal((await context.request.get(base + "/course-preview/api/practice")).status(), 401);
  assert.equal((await context.request.get(base + "/course-preview/shift")).status(), 404);
  // Use the real login form and browser cookie implementation, not a synthetic
  // APIRequestContext login. Verify the failure UI before a valid submission.
  const passwordField = page.getByLabel("Preview password");
  await passwordField.fill("synthetic-wrong-password");
  await page.getByRole("button", { name: "Open course preview" }).click();
  await page.getByRole("alert").filter({ hasText: "Could not unlock. Check the preview password." }).waitFor();
  assert.equal(await page.locator(".course-content").count(), 0);
  await passwordField.fill(password);
  await page.getByRole("button", { name: "Open course preview" }).click();
  await page.getByRole("heading", { name: "Tennessee responsible alcohol service" }).waitFor();
  const skip = page.getByRole("link", { name: "Skip to course content" });
  for (let i = 0; i < 15; i++) {
    if (await skip.evaluate(el => el === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await focused(skip, "Tab reaches skip navigation");
  await page.keyboard.press("Enter");
  await focused(page.locator("#course-main"), "skip activation focuses content");
  console.log("PASS: gated real browser, keyboard skip navigation");

  // Exercise native formative grading/retry without fabricating completion state.
  await fillLesson(page, checks[0], true);
  const failed = page.getByText(/Correct responses: 0\/3/);
  await focused(failed, "failed formative review");
  await page.getByRole("button", { name: "Try again after reviewing" }).click();
  await focused(page.locator(".course-knowledge-check").getByRole("radio").first(), "retry returns to first radio");
  for (const check of checks) {
    await fillLesson(page, check);
    await focused(page.getByText(/All three lesson questions were answered correctly/),
      "passed formative review " + check.lessonId);
    await page.getByRole("button", { name: "Mark draft lesson reviewed" }).click();
    if (check !== checks.at(-1)) {
      const next = curriculum.COURSE_LESSONS[checks.indexOf(check) + 1];
      await focused(page.getByRole("heading", { name: next.title, exact: true }), "next lesson heading");
    }
  }
  await focused(page.getByRole("heading", { name: "40-question practice knowledge check" }), "practice overview");
  console.log("PASS: actual lesson failure, retry, all 8 lesson checks and transitions");

  await page.getByRole("button", { name: /Start practice attempt 1 of 2/ }).click();
  const heading = n => page.getByRole("heading", { name: "Question " + n + " of 40", exact: true });
  const radios = () => page.locator(".course-question").getByRole("radio");
  await focused(heading(1), "starting practice");
  // Actual keyboard activation, followed by native radio arrow navigation.
  await radios().first().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await focused(radios().nth(1), "radio arrow navigation stays in the group");
  assert.ok(await radios().nth(1).isChecked());
  const wrongIndex = (bank[0].correctIndex + 1) % bank[0].options.length;
  await radios().nth(wrongIndex).check();
  await page.getByRole("button", { name: "Next question", exact: true }).click();
  await focused(heading(2), "next question heading");
  await page.getByRole("button", { name: "Previous", exact: true }).click();
  await focused(heading(1), "previous question heading");
  assert.ok(await radios().nth(wrongIndex).isChecked(), "answer survives returning");

  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await page.locator("html").evaluate(el => getComputedStyle(el).scrollBehavior), "auto");
  await page.locator(".course-question-jump > summary").click();
  await noOverflow(page, "320px question grid");
  await targetSize(page.locator(".course-question-jump-item").first(), "question jump");
  await targetSize(page.locator(".course-question .course-answer").first(), "answer label");
  await page.getByRole("button", { name: "Question 40, unanswered", exact: true }).click();
  await focused(heading(40), "jump to final unanswered question");
  assert.ok(await page.getByRole("button", { name: "Grade practice check" }).isDisabled());
  await page.getByRole("button", { name: /Go to first unanswered question 2/ }).click();
  await focused(heading(2), "first-unanswered shortcut");
  await page.locator(".course-question-jump > summary").click();
  console.log("PASS: keyboard radio, answer persistence, incomplete-grade prevention, 320px navigation and reduced motion");

  // Return to normal width for the rest of the complete synthetic attempt.
  await page.setViewportSize({ width: 1280, height: 900 });
  for (let i = 1; i < bank.length; i++) {
    await heading(i + 1).waitFor();
    await radios().nth(bank[i].correctIndex).check();
    if (i < bank.length - 1) await page.getByRole("button", { name: "Next question", exact: true }).click();
  }
  await page.getByRole("button", { name: "Grade practice check" }).click();
  const result = page.getByRole("heading", { name: /Practice score: 98% \(39\/40\)/ });
  await focused(result, "server-confirmed grade");
  assert.equal(await page.getByText("Why that choice is misleading:", { exact: true }).count(), 1);
  const targeted = page.getByRole("region", { name: "Practice your weaker topics" });
  await targeted.waitFor();
  assert.equal(await targeted.locator("details").count(), 1);
  await targeted.locator("summary").click();
  const exercise = targeted.locator("fieldset").first();
  await exercise.getByRole("radio").nth(0).check();
  await targeted.getByRole("button", { name: "Check this exercise" }).first().click();
  await targeted.getByText("Needs another look", { exact: true }).waitFor();
  await targeted.getByRole("button", { name: "Retry this exercise" }).click();
  await exercise.getByRole("radio").nth(1).check();
  await targeted.getByRole("button", { name: "Check this exercise" }).first().click();
  await targeted.getByText("Preferred response selected", { exact: true }).waitFor();
  assert.equal(await result.textContent(), "Practice score: 98% (39/40)");
  console.log("PASS: targeted weak-topic exercises, incorrect response, retry and unchanged practice grade");
  // Use the browser's own fetch/cookie implementation, not Playwright's Node
  // APIRequestContext, which applies different Secure-cookie rules on HTTP
  // loopback. Keep the application's signed HttpOnly/Secure cookies unchanged.
  const history = await page.evaluate(async () => {
    const response = await fetch("/course-preview/api/practice", {
      cache: "no-store", credentials: "same-origin",
    });
    return { status: response.status, receipt: await response.json() };
  });
  assert.equal(history.status, 200, "browser-session history GET");
  const receipt = history.receipt;
  assert.equal(receipt.officialCredit, false);
  assert.equal(receipt.attempts.length, 1);
  assert.equal(receipt.attempts[0].correct, 39);
  assert.equal(receipt.review, undefined);
  assert.equal(receipt.questions, undefined);
  await page.getByRole("button", { name: "View attempt history" }).click();
  await focused(page.getByRole("heading", { name: "40-question practice knowledge check" }), "return to history");
  assert.equal(await page.getByText("Why that choice is misleading:", { exact: true }).count(), 0);
  // Check persistence through a real navigation, not just React memory.
  await page.reload();
  await page.getByRole("button", { name: /Practice knowledge check/ }).click();
  await page.getByText(/Attempt 1: 39\/40 correct/).waitFor();
  assert.equal(await page.getByText("Why that choice is misleading:", { exact: true }).count(), 0);
  // Confirm the actual lock button clears both scoped browser cookies, then
  // a new reviewer session starts with no signed practice attempt history.
  await page.getByRole("button", { name: "Lock private preview" }).click();
  await page.getByRole("heading", { name: "Private course studio" }).waitFor();
  assert.equal(await page.locator(".course-content").count(), 0);
  const signedOutStatus = await page.evaluate(async () =>
    (await fetch("/course-preview/api/practice", { cache: "no-store" })).status);
  assert.equal(signedOutStatus, 401);
  assert.ok(!(await context.cookies()).some(c =>
    ["firstcert_course_preview", "firstcert_practice_demo"].includes(c.name)),
    "locking must remove both browser cookies");
  await page.getByLabel("Preview password").fill(password);
  const reopenStatuses = [];
  const observeReopen = response => {
    if (response.request().method() === "POST" && new URL(response.url()).origin === base)
      reopenStatuses.push(response.status());
  };
  page.on("response", observeReopen);
  try {
    await page.getByRole("button", { name: "Open course preview" }).click();
    await page.getByRole("heading", { name: "Tennessee responsible alcohol service" }).waitFor();
  } finally {
    page.off("response", observeReopen);
    const current = new URL(page.url());
    console.log("REOPEN_DIAGNOSTICS " + JSON.stringify({
      engine: browserName,
      postStatuses: reopenStatuses,
      route: current.origin === base && current.pathname === "/course-preview" ? "/course-preview" : "other",
      sessionCookiePresent: (await context.cookies()).some(c => c.name === "firstcert_course_preview"),
      lockedHeadingVisible: await page.getByRole("heading", { name: "Private course studio" }).isVisible(),
      pageErrorCount: pageErrors.length,
    }));
  }
  const freshHistory = await page.evaluate(async () => {
    const response = await fetch("/course-preview/api/practice", { cache: "no-store" });
    return { status: response.status, body: await response.json() };
  });
  assert.equal(freshHistory.status, 200);
  assert.deepEqual(freshHistory.body, { attempts: [], officialCredit: false });
  console.log("PASS: browser login rejection, unlock, lock, and fresh-session isolation");
  // Walk every first-choice branch in the actual decision lab. Fixtures supply
  // expectations only; the browser makes all choices and saves its own progress.
  const cases = load("lib/course/decision-lab.ts");
  const { resolveScenarioBranch } = load("lib/course/scenario-branches.ts");
  await page.getByRole("link", { name: /Practice 12 interactive service scenarios/ }).click();
  await page.getByRole("heading", { name: "Service decision lab" }).waitFor();
  const caseNav = page.getByRole("navigation", { name: "Scenario selection" });
  const question = page.locator(".decision-question");
  const decisionRadios = question.getByRole("radio");
  let branchesVisited = 0;
  for (const original of cases.COURSE_SCENARIOS) {
    for (let first = 0; first < 3; first++) {
      await caseNav.getByRole("button").filter({ hasText: original.title }).click();
      await question.getByText(original.decisions[0].prompt, { exact: true }).waitFor();
      assert.equal(await question.locator("input[type=radio]:checked").count(), 0);
      assert.ok(await question.getByRole("button", { name: "Check decision" }).isDisabled());
      await decisionRadios.nth(first).check();
      await question.getByRole("button", { name: "Check decision" }).click();
      await question.getByRole("button", { name: "Next decision" }).click();
      const { scenario, consequence } = resolveScenarioBranch(original, first);
      await page.getByText(consequence, { exact: true }).waitFor();
      await question.getByText(scenario.decisions[1].prompt, { exact: true }).waitFor();
      const second = (scenario.decisions[1].correctIndex + (first === 1 ? 1 : 0)) % 3;
      await decisionRadios.nth(second).check();
      await question.getByRole("button", { name: "Check decision" }).click();
      await question.getByRole("button", { name: "Finish case and review" }).click();
      const expected = cases.summarizeScenario(scenario, [first, second]);
      const heading = page.getByRole("heading", { name: expected.correct + " of 2 preferred responses selected", exact: true });
      await focused(heading, "branch recap focus: " + original.id + "/" + first);
      const recap = page.locator(".decision-complete > ol > li");
      assert.equal(await recap.count(), 2);
      for (let i = 0; i < 2; i++) {
        const item = expected.decisions[i];
        await recap.nth(i).getByText(item.prompt, { exact: true }).waitFor();
        assert.ok((await recap.nth(i).innerText()).includes(item.selected));
        assert.ok((await recap.nth(i).innerText()).includes(item.explanation));
        if (!item.correct) assert.ok((await recap.nth(i).innerText()).includes(item.recommended));
      }
      await page.getByRole("heading", { name: "Put the decision into words" }).waitFor();
      branchesVisited++;
    }
  }
  assert.equal(branchesVisited, 36);
  await page.getByText("12 of 12 cases reviewed", { exact: true }).waitFor();
  await page.reload();
  await page.getByText("12 of 12 cases reviewed", { exact: true }).waitFor();
  page.once("dialog", dialog => dialog.accept());
  await page.getByRole("button", { name: "Reset scenario reviews" }).click();
  await page.getByText("0 of 12 cases reviewed", { exact: true }).waitFor();
  await page.reload();
  await page.getByText("0 of 12 cases reviewed", { exact: true }).waitFor();
  console.log("PASS: all 36 first-choice branches, personalized recaps, focus, deduplicated progress, reload and reset");
  // Verify the new gated simulation without bypassing real browser controls.
  const { replayShift } = load("lib/course/shift-simulation.ts");
  await page.getByRole("link", { name: /Try a four-decision restaurant shift/ }).click();
  await page.getByRole("heading", { name: "One busy restaurant shift" }).waitFor();
  const shift = page.getByRole("region", { name: "Shift simulation" });
  const visited = new Set();
  // Preferred path, age-check recovery, and conflict recovery together cover
  // all eight nodes. Unit tests enumerate the remaining complete paths.
  for (const path of [[1,2,1,2], [0,0,1,0], [2,0,1,2]]) {
    for (let i = 0; i < path.length; i++) {
      const state = replayShift(path.slice(0,i));
      visited.add(state.nodeId);
      const decisionHeading = shift.getByRole("heading", { name: "Decision " + (i+1) + " of 4", exact: true });
      await decisionHeading.waitFor();
      if (i > 0) await focused(decisionHeading, "shift step " + (i+1));
      await shift.getByText(state.node.situation, { exact: true }).waitFor();
      await shift.getByText(state.node.prompt, { exact: true }).waitFor();
      assert.equal(await shift.locator("input[type=radio]:checked").count(), 0);
      assert.ok(await shift.getByRole("button", { name: "Check decision" }).isDisabled());
      await shift.getByRole("radio").nth(path[i]).check();
      await shift.getByRole("button", { name: "Check decision" }).click();
      await shift.getByText(state.node.choices[path[i]].feedback, { exact: true }).waitFor();
      await shift.getByRole("button", { name: i === 3 ? "Finish shift" : "Continue shift" }).click();
    }
    const expected = replayShift(path);
    await focused(shift.getByRole("heading", { name: "Shift reviewed: " + expected.preferredCount + " of 4 preferred responses", exact: true }), "shift recap");
    const recap = shift.locator("ol > li");
    assert.equal(await recap.count(), 4);
    for (let i = 0; i < 4; i++) {
      assert.ok((await recap.nth(i).innerText()).includes(expected.decisions[i].selected.label));
      assert.ok((await recap.nth(i).innerText()).includes(expected.decisions[i].selected.feedback));
    }
    await shift.getByRole("button", { name: "Try a different path" }).click();
    await focused(shift.getByRole("heading", { name: "Decision 1 of 4", exact: true }), "shift retry focus");
  }
  assert.equal(visited.size, 8);
  await page.setViewportSize({ width: 320, height: 800 });
  await noOverflow(page, "320px shift simulation");
  await page.reload();
  await shift.getByRole("heading", { name: "Decision 1 of 4", exact: true }).waitFor();
  assert.equal(await shift.locator("input[type=radio]:checked").count(), 0);
  console.log("PASS: gated four-stage shift, all eight situations, feedback, recap focus, retry and mobile reflow");
  assert.deepEqual(pageErrors, [], "no uncaught browser errors");
  console.log("PASS: complete signed synthetic attempt, grade focus, one targeted explanation, history isolation");
} finally {
  await browser?.close();
  if (child.exitCode === null) {
    const exited = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([exited, sleep(3000)]);
    if (child.exitCode === null) child.kill("SIGKILL");
  }
}
