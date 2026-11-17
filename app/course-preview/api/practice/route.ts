import { NextRequest, NextResponse } from "next/server";
import { PRACTICE_QUESTIONS, scorePractice } from "../../../../lib/course/practice-exam";
import { buildPracticeReview } from "../../../../lib/course/practice-review";
import { coursePreviewReady, PREVIEW_COOKIE_NAME, validPreviewSession } from "../../../../lib/course/preview-auth";
import {
  MAX_PREVIEW_PRACTICE_ATTEMPTS,
  PREVIEW_PRACTICE_COOKIE_NAME,
  readPracticeAttempts,
  signPracticeAttempts,
} from "../../../../lib/course/practice-session";

import { sameOriginRequest } from "../../../../lib/course/request-origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

function getSession(request: NextRequest) {
  if (!coursePreviewReady()) return null;
  const session = request.cookies.get(PREVIEW_COOKIE_NAME)?.value;
  return validPreviewSession(session) ? session! : null;
}

function isSameOrigin(request: NextRequest) {
  return sameOriginRequest(request);
}

function clearPracticeCookie(response: NextResponse) {
  response.cookies.set(PREVIEW_PRACTICE_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/course-preview/api/practice",
    maxAge: 0,
  });
}

export async function GET(request: NextRequest) {
  if (!coursePreviewReady()) return reply(404, { message: "Not found." });
  const session = getSession(request);
  if (!session) return reply(401, { message: "Reviewer session required." });
  const attempts = readPracticeAttempts(
    request.cookies.get(PREVIEW_PRACTICE_COOKIE_NAME)?.value, session,
  );
  return reply(200, { attempts, officialCredit: false });
}

export async function POST(request: NextRequest) {
  if (!coursePreviewReady()) return reply(404, { message: "Not found." });
  const session = getSession(request);
  if (!session) return reply(401, { message: "Reviewer session required." });
  if (!isSameOrigin(request)) return reply(403, { message: "Origin not allowed." });
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return reply(415, { message: "Expected JSON." });
  }
  const attempts = readPracticeAttempts(
    request.cookies.get(PREVIEW_PRACTICE_COOKIE_NAME)?.value, session,
  );
  if (attempts.length >= MAX_PREVIEW_PRACTICE_ATTEMPTS) {
    return reply(429, { message: "Two practice demo attempts used for this session." });
  }
  let payload: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return reply(413, { message: "Submission too large." });
    payload = JSON.parse(raw);
  } catch {
    return reply(400, { message: "Invalid JSON." });
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return reply(400, { message: "Invalid practice answers." });
  }
  const answers = (payload as Record<string, unknown>).answers;
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return reply(400, { message: "Missing answers." });
  }
  const received = answers as Record<string, unknown>;
  if (Object.keys(received).length !== PRACTICE_QUESTIONS.length ||
    !PRACTICE_QUESTIONS.every((q) =>
      Object.hasOwn(received, q.id) &&
      typeof received[q.id] === "number" &&
      Number.isInteger(received[q.id]) &&
      (received[q.id] as number) >= 0 && (received[q.id] as number) < q.options.length)) {
    return reply(400, { message: "Exactly 40 valid answers are required." });
  }
  const result = scorePractice(received as Record<string, number>);
  const review = buildPracticeReview(received as Record<string, number>);
  if (!review.ready || review.correct !== result.correct || review.total !== result.total) {
    return reply(500, { message: "Practice review could not be reconciled." });
  }
  const attempt = { ...result, submittedAt: new Date().toISOString() };
  const updated = [...attempts, attempt];
  // Correct answers and explanations are sent only after server grading.
  const response = reply(201, { attempt, attempts: updated, review, officialCredit: false });
  response.cookies.set(PREVIEW_PRACTICE_COOKIE_NAME, signPracticeAttempts(updated, session), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/course-preview/api/practice",
    maxAge: 60 * 60 * 8,
  });
  return response;
}

export async function DELETE(request: NextRequest) {
  if (!coursePreviewReady()) return reply(404, { message: "Not found." });
  if (!getSession(request)) return reply(401, { message: "Reviewer session required." });
  if (!isSameOrigin(request)) return reply(403, { message: "Origin not allowed." });
  const response = reply(200, { attempts: [], officialCredit: false });
  clearPracticeCookie(response);
  return response;
}
