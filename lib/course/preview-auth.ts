import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const PREVIEW_COOKIE_NAME = "firstcert_course_preview";
export const PREVIEW_SESSION_SECONDS = 8 * 60 * 60;

function signingSecret() {
  return process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET || "";
}

export function coursePreviewReady() {
  return process.env.FIRSTCERT_COURSE_PREVIEW_ENABLED === "true" &&
    (process.env.FIRSTCERT_COURSE_PREVIEW_PASSWORD || "").length >= 12 &&
    signingSecret().length >= 32;
}

function signature(expiry: string, nonce: string) {
  return createHmac("sha256", signingSecret())
    .update(expiry + "." + nonce).digest("hex");
}

// Each reviewer sign-in receives a fresh unpredictable token. The HMAC signs
// both the expiry and nonce; no account or state-recognized identity is asserted.
export function createPreviewSession() {
  if (!coursePreviewReady()) throw new Error("Course preview not configured");
  const expiry = String(Date.now() + PREVIEW_SESSION_SECONDS * 1000);
  const nonce = randomBytes(16).toString("hex");
  return expiry + "." + nonce + "." + signature(expiry, nonce);
}

export function validPreviewSession(token?: string) {
  if (!coursePreviewReady() || typeof token !== "string") return false;
  const match = /^(\d{13})\.([0-9a-f]{32})\.([0-9a-f]{64})$/.exec(token);
  if (!match) return false;
  const expiry = Number(match[1]);
  const now = Date.now();
  if (!Number.isSafeInteger(expiry) || expiry <= now ||
      expiry > now + PREVIEW_SESSION_SECONDS * 1000) return false;
  const expected = Buffer.from(signature(match[1], match[2]), "hex");
  const supplied = Buffer.from(match[3], "hex");
  return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export function validPreviewPassword(value: unknown) {
  if (!coursePreviewReady() || typeof value !== "string") return false;
  const wanted = Buffer.from(process.env.FIRSTCERT_COURSE_PREVIEW_PASSWORD || "", "utf8");
  const supplied = Buffer.from(value, "utf8");
  return wanted.length === supplied.length && timingSafeEqual(wanted, supplied);
}
