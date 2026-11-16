import { NextRequest, NextResponse } from "next/server";
import {
  coursePreviewReady,
  createPreviewSession,
  PREVIEW_COOKIE_NAME,
  PREVIEW_SESSION_SECONDS,
  validPreviewPassword,
} from "../../../../lib/course/preview-auth";

import { sameOriginRequest } from "../../../../lib/course/request-origin";
import { previewLoginThrottle } from "../../../../lib/course/preview-login-throttle";

export const runtime = "nodejs";

function response(message: string, status: number) {
  return NextResponse.json({ message }, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(request: NextRequest) {
  if (!coursePreviewReady()) return response("Not found.", 404);
  if (!sameOriginRequest(request)) {
    return response("Access denied.", 403);
  }
  const retryAfter = previewLoginThrottle.retryAfterSeconds();
  if (retryAfter > 0) {
    return NextResponse.json({ message: "Too many attempts. Retry later." }, {
      status: 429,
      headers: { "Cache-Control": "no-store", "Retry-After": String(retryAfter) },
    });
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
    return response("Invalid request.", 415);
  }
  let password: unknown;
  try {
    const body = await request.text();
    if (body.length > 2048) return response("Invalid request.", 400);
    const parsed: unknown = JSON.parse(body);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return response("Invalid request.", 400);
    }
    password = (parsed as Record<string, unknown>).password;
  } catch {
    return response("Invalid request.", 400);
  }
  if (!validPreviewPassword(password)) {
    previewLoginThrottle.recordFailure();
    return response("Access denied.", 403);
  }
  previewLoginThrottle.resetAfterSuccess();

  const success = response("Preview unlocked.", 200);
  success.cookies.set(PREVIEW_COOKIE_NAME, createPreviewSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/course-preview",
    maxAge: PREVIEW_SESSION_SECONDS,
  });
  return success;
}
