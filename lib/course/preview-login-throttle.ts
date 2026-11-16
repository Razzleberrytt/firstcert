/**
 * Small single-process defense against accidental or automated password guessing.
 * No IP addresses or credentials are retained. This is deliberately a GLOBAL
 * failure budget so it never trusts spoofable forwarded IP headers.
 *
 * Important: multiple application instances and serverless cold starts have
 * independent counters. A malicious visitor can also exhaust the global budget.
 * Therefore this is NOT public-facing brute-force protection: private host-edge
 * authentication and distributed rate limiting are still mandatory before
 * exposing this reviewer gate to the Internet.
 */
export const PREVIEW_LOGIN_FAILURE_LIMIT = 12;
export const PREVIEW_LOGIN_WINDOW_MS = 5 * 60 * 1000;

export class PreviewLoginThrottle {
  private failures: number[] = [];

  constructor(
    readonly limit = PREVIEW_LOGIN_FAILURE_LIMIT,
    readonly windowMs = PREVIEW_LOGIN_WINDOW_MS,
  ) {
    if (!Number.isSafeInteger(limit) || limit < 1 ||
        !Number.isSafeInteger(windowMs) || windowMs < 1000) {
      throw new Error("Invalid login throttle policy");
    }
  }

  private prune(now: number) {
    this.failures = this.failures.filter(
      timestamp => timestamp <= now && timestamp > now - this.windowMs,
    );
  }

  retryAfterSeconds(now = Date.now()): number {
    this.prune(now);
    if (this.failures.length < this.limit) return 0;
    const expiry = this.failures[0] + this.windowMs;
    return Math.max(1, Math.ceil((expiry - now) / 1000));
  }

  recordFailure(now = Date.now()) {
    this.prune(now);
    this.failures.push(now);
  }

  resetAfterSuccess() {
    this.failures = [];
  }
}

// Scoped to one Node.js runtime instance, NOT a distributed/shared lockout.
export const previewLoginThrottle = new PreviewLoginThrottle();
