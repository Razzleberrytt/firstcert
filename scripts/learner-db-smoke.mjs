import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";

/**
 * Disposable PostgreSQL-only contract test.
 * Runs ONLY against an isolated test database; deliberately refuses an
 * unsafely named target even if someone sets production credentials.
 * This does not apply a Supabase migration, create learner accounts or
 * establish regulatory approval.
 */
const db = process.env.PGDATABASE;
const host = process.env.PGHOST;
if (process.env.FIRSTCERT_ALLOW_DISPOSABLE_DB_CONTRACT !== "yes" ||
    db !== "firstcert_contract" ||
    !["127.0.0.1", "localhost"].includes(host) ||
    process.env.PGUSER !== "postgres" ||
    !process.env.PGPASSWORD) {
  throw new Error("Refusing database smoke outside explicitly configured local disposable firstcert_contract database");
}

function psql(args, label, expectedSuccess = true) {
  const result = spawnSync("psql", [
    "-X", "--no-psqlrc", "-q", "-t", "-A", "-v", "ON_ERROR_STOP=1", ...args,
  ], { encoding: "utf8", env: process.env, timeout: 15000, maxBuffer: 2 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (expectedSuccess && result.status !== 0) {
    throw new Error(label + " failed: " + (result.stderr || result.stdout));
  }
  if (!expectedSuccess && result.status === 0) {
    throw new Error(label + " unexpectedly succeeded");
  }
  return { out: result.stdout.trim(), err: result.stderr.trim() };
}
function query(sql, label = sql) {
  return psql(["-c", sql], label).out;
}
function reject(sql, label) {
  const result = psql(["-c", sql], label, false);
  assert.match(result.err, /ERROR:|FATAL:/, label + " should fail at the database, not in a shell");
}
function expect(sql, expected, label) {
  assert.equal(query(sql, label).split("\n").at(-1), String(expected), label);
}

console.log("Checking disposable PostgreSQL service...");
expect("select current_database()", "firstcert_contract", "test database identity");
expect("select current_user", "postgres", "test superuser identity");

psql(["-f", "tests/fixtures/learner-db-bootstrap.sql"], "synthetic Auth and role bootstrap");
psql(["-f", "design/learner-storage-draft.sql"], "unapplied private learner schema design");
console.log("PASS: private schema SQL executes in PostgreSQL");

// Reject silent schema drifts, inadvertent public exposure and client grants.
expect(`select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='firstcert_private' and c.relkind in ('r','p')`, 8, "eight private learner tables");
expect(`select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='firstcert_private' and c.relkind in ('r','p') and c.relrowsecurity`, 8, "RLS on all eight tables");
expect("select count(*) from pg_policies where schemaname='firstcert_private'", 0, "no client RLS policies");
expect("select has_schema_privilege('anon','firstcert_private','USAGE')", "f", "anonymous schema access revoked");
expect("select has_schema_privilege('authenticated','firstcert_private','USAGE')", "f", "authenticated schema access revoked");
for (const role of ["anon", "authenticated"]) {
  expect(`select count(*) from information_schema.role_table_grants
    where grantee='${role}' and table_schema='firstcert_private'`, 0, role + " table grants absent");
  expect(`select has_table_privilege('${role}', 'firstcert_private.course_versions','SELECT')`, "f", role + " direct select forbidden");
  expect(`select has_sequence_privilege('${role}','firstcert_private.audit_events_id_seq','USAGE')`, "f", role + " sequence access forbidden");
  reject(`set role ${role}; select * from firstcert_private.course_versions`, role + " direct SQL denied");
}
console.log("PASS: RLS, private schema, no exposed client grants/policies or sequence access");

// All identifiers are made-up fixtures. They are not connected to any real person.
const digest = "repeat('a',64)";
const user = "'00000000-0000-4000-8000-000000000001'";
const enrollment = "'10000000-0000-4000-8000-000000000001'";
reject(`insert into firstcert_private.course_versions(id,content_digest_sha256,state)
  values('bad-authorization',${digest},'authorized')`, "program approval requires documentary fields");
reject(`insert into firstcert_private.course_versions(id,content_digest_sha256,state)
  values('bad-digest','invalid','draft')`, "content digests must be SHA256");
query(`insert into firstcert_private.course_versions(id,content_digest_sha256,state)
  values('ci-draft',${digest},'draft')`);
query(`insert into firstcert_private.learner_accounts(user_id) values(${user})`);
reject(`insert into firstcert_private.learner_accounts(user_id)
  values('00000000-0000-4000-8000-000000000099')`, "orphan learner Auth FK blocked");
query(`insert into firstcert_private.enrollments(id,learner_id,course_version)
  values(${enrollment},${user},'ci-draft')`);
reject(`update firstcert_private.enrollments set state='course_completion_verified'
  where id=${enrollment}`, "unverified course completion blocked");
reject(`update firstcert_private.enrollments set verified_completion_at=now()
  where id=${enrollment}`, "verified completion fields cannot be partially set");
reject(`insert into firstcert_private.enrollments(learner_id,course_version)
  values('00000000-0000-4000-8000-000000000002','missing-version')`, "course version FK must exist");

query(`insert into firstcert_private.lesson_reviews(enrollment_id,lesson_id,source)
  values(${enrollment},'responsibility','verified_server_session')`);
reject(`insert into firstcert_private.lesson_reviews(enrollment_id,lesson_id,source)
  values(${enrollment},'responsibility','authorized_instructor')`, "duplicate lesson review rejected");
reject(`insert into firstcert_private.lesson_reviews(enrollment_id,lesson_id,source)
  values(${enrollment},'bad lesson id','verified_server_session')`, "lesson identifier validation");

query(`insert into firstcert_private.instruction_events(enrollment_id,event_type,evidence_source,metadata)
  values(${enrollment},'activity_acknowledged','trusted_server','{}')`);
reject(`insert into firstcert_private.instruction_events(enrollment_id,event_type,evidence_source,metadata)
  values(${enrollment},'session_started','trusted_server','[]')`, "metadata must be object");
reject(`insert into firstcert_private.instruction_events(enrollment_id,event_type,evidence_source,evidence_digest_sha256)
  values(${enrollment},'session_ended','trusted_server','broken')`, "event SHA digest validation");

query(`insert into firstcert_private.exam_attempts(enrollment_id,attempt_no,exam_blueprint_digest_sha256)
  values(${enrollment},1,${digest})`);
reject(`insert into firstcert_private.exam_attempts(enrollment_id,attempt_no,exam_blueprint_digest_sha256)
  values(${enrollment},3,${digest})`, "attempt limit 1–2");
reject(`insert into firstcert_private.exam_attempts(enrollment_id,attempt_no,exam_blueprint_digest_sha256)
  values(${enrollment},1,${digest})`, "duplicate attempt number");
reject(`update firstcert_private.exam_attempts set state='graded' where enrollment_id=${enrollment}`,
  "graded requires submitted/graded evidence");

query(`insert into firstcert_private.provider_reporting(enrollment_id) values(${enrollment})`);
reject(`update firstcert_private.provider_reporting set state='accepted' where enrollment_id=${enrollment}`,
  "accepted roster requires transmission, date and state receipt");
reject(`update firstcert_private.provider_reporting set state='transmitted' where enrollment_id=${enrollment}`,
  "roster transmitted requires timestamp");

query(`insert into firstcert_private.audit_events(enrollment_id,action,event_data)
  values(${enrollment},'ci_smoke_event','{}')`);
reject(`insert into firstcert_private.audit_events(enrollment_id,action,event_data)
  values(${enrollment},'x','{}')`, "audit action validation");
expect("select count(*) from firstcert_private.enrollments", 1, "synthetic enrollment is not claimed complete");
expect("select state from firstcert_private.course_versions where id='ci-draft'", "draft", "course not authorized");
console.log("PASS: synthetic FK, lifecycle, attempt, receipt and metadata constraints");

// Test immutability against superuser-originated ordinary DML, which bypasses
// RLS. A privileged administrator could still disable triggers; this is not
// an immutable off-site log or a cryptographic chain of custody.
expect(`select count(*) from pg_trigger t join pg_class c on c.oid=t.tgrelid
  join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='firstcert_private' and
  t.tgname in ('fc_instruction_events_no_modify',
               'fc_instruction_events_no_truncate',
               'fc_audit_events_no_modify',
               'fc_audit_events_no_truncate') and not t.tgisinternal`,
  4, "four append-only evidence triggers installed");
expect(`select prosecdef from pg_proc
  where oid='firstcert_private.reject_evidence_mutation()'::regprocedure`,
  "f", "rejecting trigger must remain security-invoker");
for (const role of ["anon", "authenticated"]) {
  expect(`select has_function_privilege('${role}',
    'firstcert_private.reject_evidence_mutation()', 'EXECUTE')`,
    "f", role + " cannot directly execute private trigger function");
}
for (const [table, setClause] of [
  ["instruction_events", "event_type='session_ended'"],
  ["audit_events", "action='altered_fake_event'"],
]) {
  expect(`select count(*) from firstcert_private.${table}`, 1, table + " fixture begins with one event");
  reject(`update firstcert_private.${table} set ${setClause}`,
    table + " append-only update blocked");
  reject(`delete from firstcert_private.${table}`,
    table + " append-only delete blocked");
  reject(`truncate table firstcert_private.${table}`,
    table + " append-only truncate blocked");
  expect(`select count(*) from firstcert_private.${table}`, 1,
    table + " retains original event after rejected mutations");
}
query(`insert into firstcert_private.instruction_events(enrollment_id,event_type,evidence_source,metadata)
  values(${enrollment},'session_ended','trusted_server','{}')`);
query(`insert into firstcert_private.audit_events(enrollment_id,action,event_data)
  values(${enrollment},'ci_second_append','{}')`);
expect("select count(*) from firstcert_private.instruction_events", 2,
  "valid new instruction event can be appended");
expect("select count(*) from firstcert_private.audit_events", 2,
  "valid new audit event can be appended");
console.log("PASS: append-only event triggers reject UPDATE/DELETE/TRUNCATE and preserve INSERT");



// With no schema privileges, anon/authenticated cannot reach these records.
// Grant a distinct disposable role SELECT/INSERT to prove RLS still denies
// reads and inserts even when a direct table grant was mistakenly added.
query("grant usage on schema firstcert_private to rls_probe");
query("grant select, insert on firstcert_private.course_versions to rls_probe");
query("grant truncate on firstcert_private.instruction_events, firstcert_private.audit_events to rls_probe");
for (const table of ["instruction_events", "audit_events"]) {
  reject(`set role rls_probe; truncate firstcert_private.${table}`,
    table + " truncate rejected even for table-granted non-bypass role");
}

expect("set role rls_probe; select count(*) from firstcert_private.course_versions", 0,
  "RLS hides synthetic course version from a table-granted non-bypass role");
reject(`set role rls_probe; insert into firstcert_private.course_versions
  (id,content_digest_sha256,state) values('probe-insert',${digest},'draft')`,
  "RLS denies non-privileged insert");
expect("select count(*) from firstcert_private.course_versions", 1, "unauthorized insert did not persist");
console.log("PASS: runtime RLS denies table-granted non-bypass role");

// FUTURE READ-ONLY ROLE EXPERIMENT — separate, unapplied access-design SQL.
// The fake auth.uid() above is driven by a synthetic SQL claim. A real app must
// use independently verified auth sessions and must NEVER let callers choose
// the claim or obtain this database connection/role.
const readerSql = "design/learner-read-access-draft.sql";
psql(["-f", readerSql], "future learner reader role and RLS design");
expect(`select rolcanlogin::text || ':' || rolbypassrls::text || ':' || rolsuper::text
  from pg_roles where rolname='firstcert_learner_reader'`,
  "false:false:false", "reader cannot login, bypass RLS or become superuser");
expect(`select count(*) from pg_policies where schemaname='firstcert_private'
  and policyname like 'fc_reader_own_%'`, 3, "three read-only ownership policies");
expect(`select count(*) from pg_policies where schemaname='firstcert_private'
  and cmd != 'SELECT'`, 0, "no mutation policies exist");

for (const role of ["anon", "authenticated"]) {
  expect(`select has_schema_privilege('${role}','firstcert_private','USAGE')`, "f",
    role + " still cannot access the private schema");
  expect(`select has_table_privilege('${role}', 'firstcert_private.enrollments', 'SELECT')`,
    "f", role + " still has no enrollment table grant");
}
for (const [table,readable] of [
  ["learner_accounts", true],
  ["enrollments", true],
  ["lesson_reviews", true],
  ["course_versions", false],
  ["instruction_events", false],
  ["exam_attempts", false],
  ["provider_reporting", false],
  ["audit_events", false],
]) {
  expect(`select has_table_privilege('firstcert_learner_reader',
    'firstcert_private.${table}','INSERT,UPDATE,DELETE,TRUNCATE')`,
    "f", "reader must not mutate " + table);
  if (!readable) expect(`select has_table_privilege('firstcert_learner_reader',
    'firstcert_private.${table}','SELECT')`,
    "f", "reader may not select " + table);
}
for (const [table,allowed,hidden] of [
  ["learner_accounts","user_id",""],
  ["enrollments","learner_id","verified_by"],
  ["lesson_reviews","lesson_id","observed_by"],
]) {
  expect(`select has_column_privilege('firstcert_learner_reader',
    'firstcert_private.${table}','${allowed}','SELECT')`, "t",
    table + " selected safe column granted");
  if (hidden) expect(`select has_column_privilege('firstcert_learner_reader',
    'firstcert_private.${table}','${hidden}','SELECT')`, "f",
    table + " unneeded sensitive column hidden");
}

// Add exactly one more synthetic user after earlier one-record assertions.
// All identifiers are fixed dummy UUIDs in CI; not personal information.
const user2 = "'00000000-0000-4000-8000-000000000002'";
const enrollment2 = "'10000000-0000-4000-8000-000000000002'";
query(`insert into firstcert_private.learner_accounts(user_id) values(${user2})`);
query(`insert into firstcert_private.enrollments(id,learner_id,course_version)
  values(${enrollment2},${user2},'ci-draft')`);
query(`insert into firstcert_private.lesson_reviews(enrollment_id,lesson_id,source)
  values(${enrollment2},'bac','verified_server_session')`);

function asReader(claim, sql) {
  // psql opens a fresh connection for each call; never reuse cross-identity
  // session state. The current code is CI-only and not a reusable auth helper.
  const source = claim === null ? "" :
    "set request.jwt.claim.sub = '" + claim + "'; ";
  return "set role firstcert_learner_reader; " + source + sql;
}
const ids = [
  "00000000-0000-4000-8000-000000000001",
  "00000000-0000-4000-8000-000000000002",
];
for (const id of ids) {
  const other = ids.find(v => v !== id);
  expect(asReader(id,
    "select count(*) from firstcert_private.learner_accounts"), 1,
    "reader sees exactly its own account");
  expect(asReader(id,
    "select count(*) from firstcert_private.enrollments"), 1,
    "reader sees exactly its own enrollment");
  expect(asReader(id,
    "select count(*) from firstcert_private.lesson_reviews"), 1,
    "reader sees exactly its own lesson review");
  expect(asReader(id,
    "select count(*) from firstcert_private.enrollments where learner_id='" + other + "'"),
    0, "reader cannot see the other learner via an explicit filter");
  expect(asReader(id,
    "select count(*) from firstcert_private.lesson_reviews where enrollment_id='" +
      (other === ids[0] ? "10000000-0000-4000-8000-000000000001" :
        "10000000-0000-4000-8000-000000000002") + "'"),
    0, "reader cannot enumerate another learner's lesson review");
  expect(asReader(id,
    "select user_id from firstcert_private.learner_accounts"), id,
    "reader returns only matching subject");
}
for (const table of ["learner_accounts", "enrollments", "lesson_reviews"]) {
  expect(asReader(null, "select count(*) from firstcert_private." + table), 0,
    table + " fails closed without a verified subject claim");
}
reject(asReader(ids[0], "select verified_by from firstcert_private.enrollments"),
  "reader cannot fetch restricted verification actor column");
reject(asReader(ids[0], "select * from firstcert_private.enrollments"),
  "reader cannot SELECT * and accidentally expose omitted columns");
reject(asReader(ids[0], "select * from firstcert_private.exam_attempts"),
  "reader cannot fetch qualifying exam attempts");
reject(asReader(ids[0],
  "update firstcert_private.enrollments set state='course_completion_verified'"),
  "reader cannot mutate enrollment status");
reject(asReader(ids[0],
  "delete from firstcert_private.lesson_reviews"),
  "reader cannot delete its own or another learner's reviews");
console.log("PASS: server-only hypothetical reader role, column limits and two-learner RLS isolation");

// Exercise the SAME PostgreSQL connection across consecutive learner reads.
// SET LOCAL ROLE and set_config(..., true) must BOTH disappear at COMMIT.
// This is the DB-level contract for read-gateway.ts; a real driver/pool is
// intentionally not connected until an owner-approved nonproduction project.
function scopedReadSql(id) {
  return `
    begin transaction read only;
    set local role firstcert_learner_reader;
    select set_config('request.jwt.claim.sub', '${id}', true);
    select (select count(*) from firstcert_private.learner_accounts)::text || ':' ||
           (select count(*) from firstcert_private.enrollments)::text || ':' ||
           (select count(*) from firstcert_private.lesson_reviews)::text;
    commit;
    select current_user;
    select coalesce(nullif(current_setting('request.jwt.claim.sub', true),''), 'UNSET');
  `;
}
const reusedSessionSql = scopedReadSql(ids[0]) +
  `
    begin transaction read only;
    set local role firstcert_learner_reader;
    select (select count(*) from firstcert_private.learner_accounts)::text || ':' ||
           (select count(*) from firstcert_private.enrollments)::text || ':' ||
           (select count(*) from firstcert_private.lesson_reviews)::text;
    commit;
  ` +
  scopedReadSql(ids[1]);
const sessionReadOutputs = query(reusedSessionSql, "transaction-local learner identity isolation")
  .split("\n");
assert.deepEqual(sessionReadOutputs, [
  ids[0], "1:1:1", "postgres", "UNSET",
  "0:0:0",
  ids[1], "1:1:1", "postgres", "UNSET",
], "identity and SELECT-only role must reset after each transaction on one physical connection");
console.log("PASS: same PostgreSQL connection resets both learner identity and read role across sequential transactions");

// OFFLINE AUTH SESSION-LIVENESS EXPERIMENT. This is NOT the hosted Auth
// schema. Check actual database permissions and timestamps on synthetic rows.
psql(["-f", "design/learner-session-access-draft.sql"],
  "separate non-login session reader role");
expect(`select rolcanlogin::text || ':' || rolbypassrls::text || ':' || rolsuper::text
  from pg_roles where rolname='firstcert_auth_session_reader'`,
  "false:false:false", "session checker cannot login or bypass database restrictions");
expect(`select has_schema_privilege('firstcert_auth_session_reader',
  'auth','USAGE')`, "t", "session checker can use auth schema");
expect(`select has_schema_privilege('firstcert_auth_session_reader',
  'firstcert_private','USAGE')`, "f", "session checker cannot enter learner schema");
expect(`select has_table_privilege('firstcert_auth_session_reader',
  'auth.users','SELECT')`, "f", "session checker cannot access auth user secrets");
expect(`select has_table_privilege('firstcert_auth_session_reader',
  'auth.sessions','INSERT,UPDATE,DELETE,TRUNCATE')`, "f",
  "session checker cannot mutate authentication sessions");
expect(`select has_table_privilege('firstcert_auth_session_reader',
  'auth.sessions','SELECT')`, "f", "only column-select privileges granted, not blanket select");
for (const col of ["id", "user_id", "not_after"]) {
  expect(`select has_column_privilege('firstcert_auth_session_reader',
    'auth.sessions','${col}','SELECT')`, "t", col + " lookup field allowed");
}
expect(`select has_column_privilege('firstcert_auth_session_reader',
  'auth.sessions','private_test_only','SELECT')`, "f",
  "session checker cannot inspect unrelated private columns");
for (const role of ["anon","authenticated","firstcert_learner_reader"]) {
  expect(`select has_table_privilege('${role}', 'auth.sessions', 'SELECT')`, "f",
    role + " cannot directly select Auth sessions");
}

const liveSessionA = "30000000-0000-4000-8000-000000000001";
const liveSessionB = "30000000-0000-4000-8000-000000000002";
const expiredSessionA = "30000000-0000-4000-8000-000000000003";
const revokedSessionA = "30000000-0000-4000-8000-000000000004";
query(`insert into auth.sessions(id,user_id,not_after) values
  ('${liveSessionA}', '${ids[0]}', null),
  ('${liveSessionB}', '${ids[1]}', now() + interval '1 hour'),
  ('${expiredSessionA}', '${ids[0]}', now() - interval '1 hour'),
  ('${revokedSessionA}', '${ids[0]}', now() + interval '1 hour')`);
query(`delete from auth.sessions where id='${revokedSessionA}'`);
function checkSession(sessionId, userId) {
  // Only test-generated UUIDs are interpolated by this disposable harness.
  return `begin transaction read only;
    set local role firstcert_auth_session_reader;
    select exists (
      select 1 from auth.sessions s
      where s.id='${sessionId}'::uuid
        and s.user_id='${userId}'::uuid
        and (s.not_after is null or s.not_after > statement_timestamp())
    ) as active;
    commit;`;
}
expect(checkSession(liveSessionA, ids[0]), "t", "active session for matching learner A");
expect(checkSession(liveSessionB, ids[1]), "t", "active session for matching learner B");
expect(checkSession(liveSessionA, ids[1]), "f", "mismatched learner owner denied");
expect(checkSession(expiredSessionA, ids[0]), "f", "expired session denied");
expect(checkSession(revokedSessionA, ids[0]), "f", "deleted/revoked session denied");
expect(checkSession("30000000-0000-4000-8000-000000000099", ids[0]), "f",
  "unknown session denied");
expect(checkSession(liveSessionA, "00000000-0000-4000-8000-000000000099"), "f",
  "unknown user denied");
reject(`begin transaction read only; set local role firstcert_auth_session_reader;
  select private_test_only from auth.sessions`,
  "no private Auth columns may be selected");
reject(`begin transaction read only; set local role firstcert_auth_session_reader;
  delete from auth.sessions`, "no session deletion through checker role");
reject(`begin transaction read only; set local role firstcert_auth_session_reader;
  select id from auth.users`, "no user lookup through checker role");
reject(`begin transaction read only; set local role firstcert_auth_session_reader;
  select user_id from firstcert_private.learner_accounts`,
  "session checker cannot read learner records");
const scopedAuthRole = query(checkSession(liveSessionA, ids[0]) +
  "select current_user; select current_role;",
  "auth session reader transaction scope").split("\n");
assert.deepEqual(scopedAuthRole, ["t","postgres","postgres"],
  "local Auth session reader role must reset after COMMIT on one connection");
console.log("PASS: auth session checker live, expired, revoked, mismatched and isolated SQL access");

// Disposable CI-only backend logins for the actual Node pg driver test.
// Both have NOINHERIT and receive authority to SET ROLE to one reader only.
// Credentials are fixed TEST DUMMIES, never accepted outside this loopback DB.
// Roles are created after every prior security assertion to preserve coverage.
query(`create role firstcert_ci_session_login login noinherit
  password 'ci-test-session-only-NOT-PROD'`);
query(`create role firstcert_ci_learner_login login noinherit
  password 'ci-test-learner-only-NOT-PROD'`);
query("grant firstcert_auth_session_reader to firstcert_ci_session_login with inherit false");
query("grant firstcert_learner_reader to firstcert_ci_learner_login with inherit false");
for (const login of ["firstcert_ci_session_login","firstcert_ci_learner_login"]) {
  expect(`select rolcanlogin::text || ':' || rolbypassrls::text || ':' || rolsuper::text
    from pg_roles where rolname='${login}'`,
    "true:false:false", login + " must be nonprivileged login");
}
expect(`select has_schema_privilege('firstcert_ci_session_login',
  'firstcert_private', 'USAGE')`, "f",
  "session login has no inherited learner schema access");
expect(`select has_schema_privilege('firstcert_ci_learner_login',
  'auth', 'USAGE')`, "f",
  "learner login has no inherited Auth session access");
reject(`set role firstcert_ci_session_login; select id from auth.sessions`,
  "session login cannot directly read Auth without SET LOCAL ROLE");
reject(`set role firstcert_ci_learner_login;
  select user_id from firstcert_private.learner_accounts`,
  "learner login cannot directly read learner records without SET LOCAL ROLE");
// Using SET ROLE from a postgres SUPERUSER cannot simulate login role
// membership: the original session_user remains postgres and can assume
// any role. Inspect membership here, and exercise the actual login over TCP
// in the real node-postgres integration test.
expect(`select pg_has_role('firstcert_ci_learner_login',
  'firstcert_auth_session_reader', 'SET')`, "f",
  "learner login has no SET authority for Auth reader");
expect(`select pg_has_role('firstcert_ci_session_login',
  'firstcert_learner_reader', 'SET')`, "f",
  "session login has no SET authority for learner reader");
expect(`select pg_has_role('firstcert_ci_learner_login',
  'firstcert_learner_reader', 'SET')`, "t",
  "learner login may SET only its reader");
expect(`select pg_has_role('firstcert_ci_session_login',
  'firstcert_auth_session_reader', 'SET')`, "t",
  "Auth login may SET only its reader");
console.log("PASS: two disjoint backend test logins enforce narrow role boundaries");

console.log("SUCCESS: disposable Postgres learner schema contract (NO live database, official learners or approval)");
