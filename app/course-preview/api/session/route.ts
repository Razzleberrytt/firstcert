import { NextRequest, NextResponse } from "next/server";
import { coursePreviewReady, PREVIEW_COOKIE_NAME } from "../../../../lib/course/preview-auth";
import { PREVIEW_PRACTICE_COOKIE_NAME } from "../../../../lib/course/practice-session";
import { sameOriginRequest } from "../../../../lib/course/request-origin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reply(status: number, message: string) {
  return NextResponse.json({ message, officialCredit: false }, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

/**
 * Cookie logout is only reachable under /course-preview where the scoped
 * reviewer session cookie is actually sent by the browser.
 * This removes local browser credentials; it does not revoke an already
 * copied stateless token, terminate other browsers, or delete localStorage.
 */
export async function DELETE(request: NextRequest) {
  if (!coursePreviewReady()) return reply(404, "Not found.");
  if (!sameOriginRequest(request)) return reply(403, "Origin not allowed.");

  const response = reply(200, "Reviewer browser cookies cleared.");
  response.cookies.set(PREVIEW_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/course-preview",
    maxAge: 0,
  });
  response.cookies.set(PREVIEW_PRACTICE_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/course-preview/api/practice",
    maxAge: 0,
  });
  return response;
}
