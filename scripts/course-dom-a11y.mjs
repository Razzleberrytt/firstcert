// Targeted DOM accessibility audit of the built, gated NONCREDIT preview.
// All credentials and answers are synthetic. No actual learners or live site.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { createServer } from "node:net";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const dependencyRoot = process.env.FIRSTCERT_BROWSER_DEPS;
if (!dependencyRoot) throw Error("Set FIRSTCERT_BROWSER_DEPS to the isolated Playwright installation directory.");
const { chromium, firefox, webkit } = createRequire(join(resolve(dependencyRoot), "package.json"))("playwright-core");
const browserName = process.env.FIRSTCERT_BROWSER_ENGINE ?? "chromium";
if (!["chromium", "firefox", "webkit"].includes(browserName)) {
  throw Error("Unsupported FIRSTCERT_BROWSER_ENGINE: " + browserName);
}
const browserType = ({ chromium, firefox, webkit })[browserName];
const password = "synthetic-reviewer-" + randomBytes(16).toString("hex");
const secret = randomBytes(32).toString("hex");
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function start() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const port = socket.address().port;
  await new Promise((resolve, reject) => socket.close(error => error ? reject(error) : resolve()));
  // WebKit did not persist the preview cookie on the numeric HTTP loopback
  // origin (CI #167). Test the localhost hostname without changing cookie policy.
  const base = "http://localhost:" + port;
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
      if ((await fetch("http://127.0.0.1:" + port + "/", { signal: AbortSignal.timeout(1000) })).ok) return { child, base };
    } catch { /* Wait for the disposable localhost server. */ }
    await sleep(250);
  }
  child.kill("SIGTERM");
  throw Error("Local production server not ready: " + tail);
}


async function audit(page, state) {
  const report = await page.evaluate(() => {
    const issues = [];
    const visible = el => el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== "hidden" && !el.closest("[aria-hidden='true']");
    const nonempty = value => Boolean(value && value.trim());
    const ids = new Map();
    for (const el of document.querySelectorAll("[id]")) {
      if (!el.id) continue;
      ids.set(el.id, (ids.get(el.id) || 0) + 1);
    }
    for (const [id, count] of ids) if (count > 1) issues.push("duplicate id: " + id);
    const referenced = el => (el.getAttribute("aria-labelledby") || "").trim().split(/\s+/)
      .filter(Boolean).some(id => nonempty(document.getElementById(id)?.textContent));
    const labelled = el => nonempty(el.getAttribute("aria-label")) || referenced(el) ||
      Array.from(el.labels || []).some(label => nonempty(label.textContent));
    const textName = el => nonempty(el.textContent) || labelled(el) ||
      Array.from(el.querySelectorAll("img[alt]")).some(img => nonempty(img.alt));
    const mains = [...document.querySelectorAll("main,[role='main']")].filter(visible);
    if (mains.length !== 1) issues.push("expected one visible main landmark; found " + mains.length);
    const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible);
    if (!headings.length || headings.some(h => !textName(h))) issues.push("missing or empty visible heading");
    const controls = [...document.querySelectorAll("input:not([type='hidden']),select,textarea,button,a[href],progress")].filter(visible);
    for (const el of controls) {
      if (el.matches("button,a[href]") ? !textName(el) : !labelled(el)) {
        issues.push("missing control label: " + el.tagName + " " + (el.id || el.getAttribute("name") || el.getAttribute("href") || ""));
      }
    }
    for (const el of document.querySelectorAll("[aria-labelledby],[aria-describedby],[aria-controls]")) {
      if (!visible(el)) continue;
      for (const attr of ["aria-labelledby","aria-describedby","aria-controls"]) {
        if (!el.hasAttribute(attr)) continue;
        const refs = el.getAttribute(attr).trim().split(/\s+/).filter(Boolean);
        if (!refs.length || refs.some(id => !document.getElementById(id))) issues.push("broken " + attr + ": " + el.getAttribute(attr));
      }
    }
    for (const group of document.querySelectorAll("fieldset")) {
      if (visible(group) && group.querySelector("input[type='radio']") &&
          !nonempty(group.querySelector(":scope > legend")?.textContent)) issues.push("radio fieldset without legend");
    }
    return { issues, controls: controls.length, headings: headings.length };
  });
  assert.ok(report.controls > 0 && report.headings > 0, state + ": empty audit");
  assert.deepEqual(report.issues, [], state + ": " + report.issues.join("; "));
  console.log("PASS: " + state + " — " + report.controls + " controls, " + report.headings + " headings");
}

const { child, base } = await start();
let browser;
try {
  browser = await browserType.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.route("**/*", route => new URL(route.request().url()).origin === base ? route.continue() : route.abort());
  await page.goto(base + "/course-preview");
  await page.getByRole("heading", { name: "Private course studio" }).waitFor();
  await audit(page, "locked preview");
  // Capture only status codes and allowlisted route categories, never credentials,
  // cookies, request bodies, query strings, or raw browser error messages.
  const authStatuses = [];
  const observeAuth = response => {
    if (response.request().method() === "POST" && new URL(response.url()).origin === base) {
      authStatuses.push(response.status());
    }
  };
  page.on("response", observeAuth);
  try {
    await page.getByLabel("Preview password").fill(password);
    await page.getByRole("button", { name: "Open course preview" }).click();
    await page.getByRole("heading", { name: "Tennessee responsible alcohol service" }).waitFor();
  } catch {
    const url = new URL(page.url());
    const finalRoute = url.origin === base && url.pathname === "/course-preview"
      ? "/course-preview" : "[redacted]";
    console.error("AUTH_TRANSITION " + JSON.stringify({
      engine: browserName, finalRoute, postStatuses: authStatuses,
      locked: await page.getByRole("heading", { name: "Private course studio" }).isVisible(),
      courseVisible: await page.getByRole("heading", { name: "Tennessee responsible alcohol service" }).isVisible(),
      pageErrorCount: errors.length,
      // Inspect only cookie metadata; never emit the signed token.
      sessionCookieStored: (await context.cookies(base + "/course-preview"))
        .some(cookie => cookie.name === "firstcert_course_preview"),
      secureContext: await page.evaluate(() => window.isSecureContext),
    }));
    throw Error("Private course authentication transition failed");
  } finally {
    page.off("response", observeAuth);
  }
  await audit(page, "lesson player");
  await page.getByRole("button", { name: /Practice knowledge check/ }).click();
  await page.getByRole("heading", { name: "40-question practice knowledge check" }).waitFor();
  await audit(page, "practice overview");
  await page.goto(base + "/course-preview/lab");
  await page.getByRole("heading", { name: "Service decision lab" }).waitFor();
  await audit(page, "decision lab");
  await page.locator(".decision-question").getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check decision" }).click();
  await page.getByRole("button", { name: "Next decision" }).click();
  await audit(page, "branch follow-up");
  await page.locator(".decision-question").getByRole("radio").first().check();
  await page.getByRole("button", { name: "Check decision" }).click();
  await page.getByRole("button", { name: "Finish case and review" }).click();
  await page.getByRole("heading", { name: /preferred responses selected/ }).waitFor();
  await audit(page, "branch recap");
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  if (child.exitCode === null) {
    const exited = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([exited, sleep(3000)]);
    if (child.exitCode === null) child.kill("SIGKILL");
  }
}
