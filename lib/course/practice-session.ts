import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { COURSE_VERSION } from "./curriculum";

export type PracticeAttempt = {
  submittedAt: string;
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
};

export const PREVIEW_PRACTICE_COOKIE_NAME = "firstcert_practice_demo";
export const MAX_PREVIEW_PRACTICE_ATTEMPTS = 2;

function secret() {
  return process.env.FIRSTCERT_COURSE_PREVIEW_SESSION_SECRET || "";
}

function sessionFingerprint(previewSession: string) {
  return createHash("sha256").update(previewSession).digest("hex").slice(0, 32);
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update("course-practice-v1:").update(payload).digest("hex");
}

export function validPracticeAttempt(value: unknown): value is PracticeAttempt {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return false;
  const a = value as Record<string, unknown>;
  return typeof a.submittedAt === "string" &&
    Number.isFinite(Date.parse(a.submittedAt)) &&
    typeof a.correct === "number" && Number.isInteger(a.correct) &&
    a.correct >= 0 && a.correct <= 40 &&
    a.total === 40 && typeof a.percent === "number" &&
    a.percent === Math.round(a.correct / 40 * 100) &&
    typeof a.passed === "boolean" && a.passed === (a.percent >= 70);
}

// A tamper-evident DEMO counter, not durable regulated student evidence.
// Clearing cookies, reauthentication, or using another device can reset attempts.
export function signPracticeAttempts(attempts: readonly PracticeAttempt[], previewSession: string) {
  if (secret().length < 32 || !previewSession ||
      attempts.length > MAX_PREVIEW_PRACTICE_ATTEMPTS || !attempts.every(validPracticeAttempt)) {
    throw new Error("Invalid practice demo state");
  }
  const payload = Buffer.from(JSON.stringify({
    version: COURSE_VERSION,
    session: sessionFingerprint(previewSession),
    attempts,
  })).toString("base64url");
  return payload + "." + sign(payload);
}

export function readPracticeAttempts(cookie: string | undefined, previewSession: string): PracticeAttempt[] {
  if (!cookie || !previewSession || secret().length < 32 || cookie.length > 2048) return [];
  const match = /^([A-Za-z0-9_-]{10,1800})\.([a-f0-9]{64})$/.exec(cookie);
  if (!match) return [];
  const expected = Buffer.from(sign(match[1]), "hex");
  const supplied = Buffer.from(match[2], "hex");
  if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) return [];
  try {
    const parsed: unknown = JSON.parse(Buffer.from(match[1], "base64url").toString("utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
    const state = parsed as Record<string, unknown>;
    if (state.version !== COURSE_VERSION || state.session !== sessionFingerprint(previewSession)) return [];
    if (!Array.isArray(state.attempts) || state.attempts.length > MAX_PREVIEW_PRACTICE_ATTEMPTS ||
        !state.attempts.every(validPracticeAttempt)) return [];
    return state.attempts;
  } catch {
    return [];
  }
}
