/**
 * FUTURE LEARNER SESSION-LIVENESS ADAPTER — NOT CONFIGURED OR ROUTED.
 *
 * A cryptographically verified Auth JWT is necessary but not sufficient:
 * its signed session_id must still exist for that exact user, and its
 * optional database-enforced not_after deadline must not have passed.
 *
 * Never use the reviewer session, arbitrary client claims or a browser DB
 * connection here. The supplied pool must be a trusted, exclusively checked
 * out backend connection with permission to assume only the narrow,
 * non-login auth-session-reader role.
 *
 * This is an integration contract. A hosted Supabase project may differ in
 * auth.sessions schema, RLS, session invalidation semantics and permissions;
 * verify against the live hosted environment before any real learner use.
 */
import type { ActiveSessionCheck } from "./verified-session";
import type { RestrictedSqlPool } from "./read-gateway";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const SESSION_EXISTS_SQL = `
  select exists (
    select 1 from auth.sessions s
    where s.id = $1::uuid
      and s.user_id = $2::uuid
      and (s.not_after is null or s.not_after > statement_timestamp())
  ) as active
`;

/**
 * Returns false on missing/revoked/expired/mismatched sessions, invalid
 * identities or any connectivity, SQL, parsing, or transaction failure.
 *
 * The caller (verified-session.ts) must verify a signed access token BEFORE
 * invoking this check. The backend pool is NOT a client-visible capability.
 */
export function createPostgresActiveSessionCheck(
  pool: RestrictedSqlPool,
): ActiveSessionCheck {
  if (!pool || typeof pool.connect !== "function") {
    throw new Error("A trusted private Auth session connection pool is required");
  }

  return async ({ userId, sessionId }): Promise<boolean> => {
    if (typeof userId !== "string" || !UUID.test(userId) ||
        typeof sessionId !== "string" || !UUID.test(sessionId)) return false;

    let client;
    try {
      client = await pool.connect();
    } catch {
      return false;
    }

    let started = false;
    let discard: Error | undefined;
    try {
      await client.query("BEGIN TRANSACTION READ ONLY");
      started = true;
      await client.query("SET LOCAL ROLE firstcert_auth_session_reader");
      // Both values come from an already verified token, and are still bound
      // parameters rather than interpolated SQL. This lookup is never exposed
      // as a general-purpose SQL query API.
      const result = await client.query<{ active: boolean }>(
        SESSION_EXISTS_SQL, [sessionId, userId],
      );
      const valid = result.rows.length === 1 && result.rows[0]?.active === true;
      await client.query("COMMIT");
      started = false;
      return valid;
    } catch {
      // A connection that experienced ANY transaction failure must never be
      // recycled for another authenticated learner, even after rollback.
      discard = new Error("Discard failed session-liveness connection");
      if (started) {
        try { await client.query("ROLLBACK"); }
        catch { /* discard regardless of rollback outcome */ }
      }
      return false;
    } finally {
      client.release(discard);
    }
  };
}
