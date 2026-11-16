/**
 * FUTURE LEARNER AUTHENTICATION CONTRACT — NO ROUTES USE THIS.
 *
 * The trusted caller must provide the project's public signing keys and a
 * server-owned active-session check. A verified JWT alone does NOT establish
 * that the account/session is still active, authorized for regulated training,
 * or enrolled in an approved course.
 *
 * Do not call this from client components, expose signing keys/secrets, trust
 * user_metadata, or use browser-supplied database claims.
 */
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

const JWT_LIMIT = 8192;
const PROJECT_REF = /^[a-z0-9]{20}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const BEARER = /^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/;

export type VerifiedLearnerSession = Readonly<{
  userId: string;
  sessionId: string;
  issuedAt: number;
  expiresAt: number;
}>;

export type ActiveSessionCheck = (
  claim: Readonly<{ userId: string; sessionId: string }>,
) => Promise<boolean>;

export type LearnerTokenVerifierOptions = Readonly<{
  projectRef: string;
  /** A public-key resolver created by a trusted server. Never choose keys from token payload. */
  keyResolver: JWTVerifyGetKey;
  /** Must independently check session_id and owner against trusted current Auth records. */
  isActiveSession: ActiveSessionCheck;
}>;

/**
 * Caller must supply a key resolver from its known Supabase Auth issuer.
 * This separate constructor is suitable only for an owner-configured
 * asymmetric Supabase project (ES256 / RS256).
 *
 * It does not implement database/session liveness checks or configure any
 * live FirstCert project. Exposing this verifier as a public route is blocked
 * by the repository's pre-approval guardrails.
 */
export function supabasePublicSigningKeys(projectRef: string): JWTVerifyGetKey {
  if (!PROJECT_REF.test(projectRef)) throw new Error("Invalid trusted Supabase project reference");
  const jwksUrl = new URL(`https://${projectRef}.supabase.co/auth/v1/.well-known/jwks.json`);
  return createRemoteJWKSet(jwksUrl, {
    timeoutDuration: 4000,
    cooldownDuration: 30_000,
    cacheMaxAge: 300_000,
  });
}

export function createLearnerTokenVerifier(options: LearnerTokenVerifierOptions) {
  if (!PROJECT_REF.test(options.projectRef) ||
      typeof options.keyResolver !== "function" ||
      typeof options.isActiveSession !== "function") {
    throw new Error("Trusted project keys and session-liveness check are required");
  }
  const issuer = `https://${options.projectRef}.supabase.co/auth/v1`;

  return async (authorizationHeader: unknown): Promise<VerifiedLearnerSession | null> => {
    if (typeof authorizationHeader !== "string" ||
        authorizationHeader.length > JWT_LIMIT + 7) return null;
    const parsed = BEARER.exec(authorizationHeader);
    if (!parsed || parsed[1].length > JWT_LIMIT) return null;

    try {
      const { payload, protectedHeader } = await jwtVerify(parsed[1], options.keyResolver, {
        issuer,
        audience: "authenticated",
        algorithms: ["ES256", "RS256"],
        requiredClaims: ["iss", "aud", "exp", "sub", "iat", "session_id", "role"],
        maxTokenAge: "2h",
        clockTolerance: "3s",
      });
      if (protectedHeader.typ !== undefined && protectedHeader.typ !== "JWT") return null;
      // Anonymous Auth users can carry role=authenticated in Supabase.
      // Requiring an explicit false avoids silently treating them as enrolled learners.
      if (payload.role !== "authenticated" || payload.is_anonymous !== false ||
          typeof payload.sub !== "string" || !UUID.test(payload.sub) ||
          typeof payload.session_id !== "string" || !UUID.test(payload.session_id) ||
          typeof payload.exp !== "number" || typeof payload.iat !== "number" ||
          payload.iat >= payload.exp) return null;

      const claim = { userId: payload.sub, sessionId: payload.session_id };
      // Fail closed on removed, revoked, expired, mismatched or unavailable
      // session records. NEVER replace this with caller-supplied metadata.
      const active = await options.isActiveSession(claim);
      if (active !== true) return null;
      return Object.freeze({
        ...claim,
        issuedAt: payload.iat,
        expiresAt: payload.exp,
      });
    } catch {
      // Do not leak JWT contents, auth-provider outage details or key IDs.
      return null;
    }
  };
}
