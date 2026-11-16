/**
 * FUTURE SERVER-ONLY LEARNER READER GATEWAY — NO ROUTE, POOL OR DB IS WIRED.
 *
 * Uses cryptographically verified and independently checked Auth sessions
 * before opening a PostgreSQL transaction. The identity is applied with a
 * parameterized, transaction-local GUC to the no-login SELECT-only RLS role.
 *
 * This is an offline adapter contract, NOT a live Supabase connection:
 * A future pool must use a trusted backend login authorized to SET LOCAL ROLE,
 * must prohibit arbitrary SQL from callers, and must never expose its
 * credentials to the browser or to a public Data API.
 */
import {
  createLearnerTokenVerifier,
  type LearnerTokenVerifierOptions,
} from "./verified-session";

export type QueryResult<T> = Readonly<{ rows: readonly T[] }>;

export type RestrictedSqlClient = {
  query<T extends object = Record<string, unknown>>(
    sql: string,
    parameters?: readonly unknown[],
  ): Promise<QueryResult<T>>;
  /** Passing an error signals that this connection must be discarded. */
  release(error?: Error): void;
};

export type RestrictedSqlPool = {
  /** The caller alone owns the connection until release; no shared session state. */
  connect(): Promise<RestrictedSqlClient>;
};

export type LearnerAccount = Readonly<{
  userId: string;
  state: string;
  createdAt: Date | string;
}>;

export type LearnerEnrollment = Readonly<{
  id: string;
  learnerId: string;
  courseVersion: string;
  state: string;
  startedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}>;

export type LearnerLessonReview = Readonly<{
  enrollmentId: string;
  lessonId: string;
  reviewedAt: Date | string;
  source: string;
}>;

export type LearnerReadSnapshot = Readonly<{
  account: LearnerAccount | null;
  enrollments: readonly LearnerEnrollment[];
  lessonReviews: readonly LearnerLessonReview[];
}>;

export type LearnerReadGatewayOptions = LearnerTokenVerifierOptions & Readonly<{
  pool: RestrictedSqlPool;
}>;

// Fixed SQL only; deliberately no dynamic identifiers or caller-supplied
// SELECT projections. Both explicit user filters and RLS constrain results.
// No exam attempts, instructor identities, verification evidence, or receipts.
const ACCOUNT_SQL = `
  select user_id as "userId", state, created_at as "createdAt"
  from firstcert_private.learner_accounts
  where user_id = $1::uuid
`;
const ENROLLMENTS_SQL = `
  select id, learner_id as "learnerId", course_version as "courseVersion",
    state, started_at as "startedAt", created_at as "createdAt",
    updated_at as "updatedAt"
  from firstcert_private.enrollments
  where learner_id = $1::uuid
  order by created_at desc, id
`;
const REVIEWS_SQL = `
  select r.enrollment_id as "enrollmentId", r.lesson_id as "lessonId",
    r.reviewed_at as "reviewedAt", r.source
  from firstcert_private.lesson_reviews r
  join firstcert_private.enrollments e on e.id = r.enrollment_id
  where e.learner_id = $1::uuid
  order by r.reviewed_at desc, r.lesson_id
`;

export function createLearnerReadGateway({
  pool, ...verification
}: LearnerReadGatewayOptions) {
  if (!pool || typeof pool.connect !== "function") {
    throw new Error("A trusted exclusive-connection pool is required");
  }

  // The raw Authorization header is the ONLY caller input. Do not accept
  // an externally constructed user ID, a decoded but unverified JWT, a
  // selected SQL role, a target learner ID, or arbitrary SQL.
  const verifyBearer = createLearnerTokenVerifier(verification);

  return async (authorizationHeader: unknown): Promise<LearnerReadSnapshot | null> => {
    const subject = await verifyBearer(authorizationHeader);
    if (!subject) return null;

    const client = await pool.connect();
    let transactionStarted = false;
    let discarded: Error | undefined;
    try {
      await client.query("BEGIN TRANSACTION READ ONLY");
      transactionStarted = true;

      // Required role is constant; not user-selected. SET LOCAL and the GUC
      // must disappear after COMMIT/ROLLBACK on a reused pooled connection.
      await client.query("SET LOCAL ROLE firstcert_learner_reader");
      await client.query(
        "select set_config('request.jwt.claim.sub', $1, true)",
        [subject.userId],
      );

      const [accounts, enrollments, lessonReviews] = await (async () => {
        // Sequential queries: never run concurrent operations on the same
        // transaction-bound client.
        const accounts = await client.query<LearnerAccount>(ACCOUNT_SQL, [subject.userId]);
        const enrollments = await client.query<LearnerEnrollment>(ENROLLMENTS_SQL, [subject.userId]);
        const reviews = await client.query<LearnerLessonReview>(REVIEWS_SQL, [subject.userId]);
        return [accounts.rows, enrollments.rows, reviews.rows] as const;
      })();

      // Defense in depth if a future driver maps a query incorrectly or a
      // policy unexpectedly exposes another learner's rows: fail closed.
      if (accounts.length > 1 ||
          accounts.some(a => a.userId !== subject.userId) ||
          enrollments.some(e => e.learnerId !== subject.userId) ||
          lessonReviews.some(r => !enrollments.some(e => e.id === r.enrollmentId))) {
        throw new Error("Learner read invariant failed");
      }

      await client.query("COMMIT");
      transactionStarted = false;
      return Object.freeze({
        account: accounts[0] ?? null,
        enrollments: Object.freeze([...enrollments]),
        lessonReviews: Object.freeze([...lessonReviews]),
      });
    } catch (cause) {
      // On ANY query failure, even if rollback appears successful, discard
      // this connection. A failed ROLLBACK must not return a tainted pooled
      // connection to a different authenticated user.
      discarded = new Error("Discard failed learner read connection", { cause });
      if (transactionStarted) {
        try { await client.query("ROLLBACK"); }
        catch { /* discard the connection; preserve the original failure */ }
      }
      throw cause;
    } finally {
      client.release(discarded);
    }
  };
}
