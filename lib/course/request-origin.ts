/**
 * Enforce browser same-origin for private reviewer write endpoints.
 *
 * Next.js can normalize request.nextUrl.origin behind a host/proxy, so compare
 * the browser's Origin against the HTTP Host actually routed to this app.
 * For deployed sites, use HTTPS and optionally set FIRSTCERT_CANONICAL_ORIGIN
 * to an exact trusted public origin. Never trust arbitrary x-forwarded-*.
 *
 * This is CSRF protection, NOT rate limiting, user identity or a WAF.
 */
type HeaderReader = { get(name: string): string | null };
export type OriginCheckedRequest = { headers: HeaderReader };

const LOOPBACK_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/i;

function canonicalOrigin() {
  const configured = process.env.FIRSTCERT_CANONICAL_ORIGIN?.trim();
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.origin !== configured || !["https:", "http:"].includes(url.protocol)) return "INVALID";
    if (url.protocol === "http:" && !LOOPBACK_HOST.test(url.host)) return "INVALID";
    return configured;
  } catch {
    return "INVALID";
  }
}

export function sameOriginRequest(request: OriginCheckedRequest): boolean {
  const rawOrigin = request.headers.get("origin");
  const rawHost = request.headers.get("host");
  if (!rawOrigin || !rawHost || rawHost.includes("/") || rawHost.includes("@")) return false;
  try {
    const source = new URL(rawOrigin);
    if (source.origin !== rawOrigin || !["https:", "http:"].includes(source.protocol)) return false;
    if (source.host.toLowerCase() !== rawHost.toLowerCase()) return false;
    if (source.protocol !== "https:" && !LOOPBACK_HOST.test(source.host)) return false;
    const canonical = canonicalOrigin();
    return canonical !== "INVALID" && (!canonical || canonical === rawOrigin);
  } catch {
    return false;
  }
}
