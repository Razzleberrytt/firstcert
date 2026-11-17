/**
 * Fail-closed, read-only PostgreSQL access-contract inspection.
 *
 * These checks intentionally inspect the exact UNAPPLIED FirstCert learner
 * design and the disposable CI backend login roles. Passing does NOT mean
 * Supabase compatibility, approved course status or deployment readiness.
 *
 * Every SQL statement is a static SELECT. No SQL, identifiers, credentials,
 * student data or project details are constructed from user input.
 */
export const PREFLIGHT_CHECKS = Object.freeze([
  {
    id: "private_rls_eight_tables",
    sql: `select (count(*) = 8 and bool_and(c.relrowsecurity)) as ok
      from pg_class c join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='firstcert_private' and c.relkind in ('r','p')`,
  },
  {
    id: "reader_roles_nologin_noinherit_nobypass",
    sql: `select (count(*) = 2 and
      bool_and(not r.rolcanlogin and not r.rolinherit and not r.rolbypassrls and not r.rolsuper)) as ok
      from pg_roles r where r.rolname in
      ('firstcert_learner_reader','firstcert_auth_session_reader')`,
  },
  {
    id: "browser_roles_no_private_schema_access",
    sql: `select
      (not has_schema_privilege('anon','firstcert_private','USAGE') and
       not has_schema_privilege('authenticated','firstcert_private','USAGE')) as ok`,
  },
  {
    id: "browser_roles_no_private_table_or_column_grants",
    sql: `select not exists(
      select 1 from pg_class c
      join pg_namespace n on n.oid=c.relnamespace
      join pg_attribute a on a.attrelid=c.oid
      where n.nspname='firstcert_private' and c.relkind in ('r','p')
        and a.attnum>0 and not a.attisdropped
        and (
          has_column_privilege('anon',c.oid,a.attnum,'SELECT') or
          has_column_privilege('authenticated',c.oid,a.attnum,'SELECT') or
          has_table_privilege('anon',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE') or
          has_table_privilege('authenticated',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE')
        )
    ) as ok`,
  },
  {
    id: "private_rls_policies_exactly_three_read_only",
    sql: `select (count(*)=3 and bool_and(
      p.cmd='SELECT' and p.roles=ARRAY['firstcert_learner_reader']::name[] and
      p.policyname in (
        'fc_reader_own_account','fc_reader_own_enrollment','fc_reader_own_lesson_reviews'
      ) and p.qual like '%auth.uid%')) as ok
      from pg_policies p where p.schemaname='firstcert_private'`,
  },
  {
    id: "reader_only_exact_safe_columns",
    sql: `select (count(*) filter(where has_column_privilege('firstcert_learner_reader',c.oid,a.attnum,'SELECT'))=14 and bool_and(
      has_column_privilege('firstcert_learner_reader',c.oid,a.attnum,'SELECT') =
      (a.attname = any(
        case c.relname
          when 'learner_accounts' then ARRAY['user_id','state','created_at']
          when 'enrollments' then ARRAY[
            'id','learner_id','course_version','state','started_at','created_at','updated_at'
          ]
          when 'lesson_reviews' then ARRAY['enrollment_id','lesson_id','reviewed_at','source']
          else ARRAY[]::text[]
        end
      ))
    )) as ok
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    join pg_attribute a on a.attrelid=c.oid
    where n.nspname='firstcert_private'
      and c.relname in ('learner_accounts','enrollments','lesson_reviews')
      and a.attnum>0 and not a.attisdropped`,
  },
  {
    id: "reader_no_private_mutation_rights",
    sql: `select (count(*)=8 and bool_and(
      not has_table_privilege('firstcert_learner_reader',c.oid,
        'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    )) as ok
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='firstcert_private' and c.relkind in ('r','p')`,
  },
  {
    id: "reader_no_sensitive_tables",
    sql: `select (count(distinct c.oid)=5 and bool_and(
      not has_column_privilege('firstcert_learner_reader',c.oid,a.attnum,'SELECT')
    )) as ok
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    join pg_attribute a on a.attrelid=c.oid
    where n.nspname='firstcert_private' and c.relname in
      ('course_versions','instruction_events','exam_attempts',
       'provider_reporting','audit_events') and c.relkind in ('r','p')
      and a.attnum>0 and not a.attisdropped`,
  },
  {
    id: "reader_no_auth_session_or_user_access",
    sql: `select (not exists (
      select 1 from pg_attribute a
      where a.attrelid in ('auth.sessions'::regclass,'auth.users'::regclass)
        and a.attnum>0 and not a.attisdropped
        and has_column_privilege('firstcert_learner_reader',a.attrelid,a.attnum,'SELECT')
      ) and
      not has_schema_privilege('firstcert_auth_session_reader','firstcert_private','USAGE')) as ok`,
  },
  {
    id: "session_reader_only_three_auth_columns",
    sql: `select (count(*)>=3 and count(*) filter(where
      has_column_privilege('firstcert_auth_session_reader','auth.sessions',a.attnum,'SELECT')
    )=3 and bool_and(
      has_column_privilege('firstcert_auth_session_reader','auth.sessions',a.attnum,'SELECT') =
      (a.attname in ('id','user_id','not_after'))
    )) as ok
    from pg_attribute a where a.attrelid='auth.sessions'::regclass
      and a.attnum>0 and not a.attisdropped`,
  },
  {
    id: "session_reader_no_other_auth_or_write_privileges",
    sql: `select (not exists (
      select 1 from pg_attribute a
      where a.attrelid='auth.users'::regclass
        and a.attnum>0 and not a.attisdropped
        and has_column_privilege('firstcert_auth_session_reader',a.attrelid,a.attnum,'SELECT')
    ) and
      not has_table_privilege('firstcert_auth_session_reader','auth.sessions',
        'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
    ) as ok`,
  },
  {
    id: "browser_roles_no_auth_session_reads",
    sql: `select not exists (
      select 1 from pg_attribute a
      where a.attrelid='auth.sessions'::regclass
        and a.attnum>0 and not a.attisdropped
        and (has_column_privilege('anon',a.attrelid,a.attnum,'SELECT') or
             has_column_privilege('authenticated',a.attrelid,a.attnum,'SELECT'))
    ) as ok`,
  },
  {
    id: "ci_logins_noinherit_and_disjoint_set_rights",
    sql: `select (
      (select count(*)=2 and bool_and(rolcanlogin and not rolinherit and
       not rolsuper and not rolbypassrls)
       from pg_roles where rolname in
        ('firstcert_ci_session_login','firstcert_ci_learner_login')) and
      pg_has_role('firstcert_ci_session_login','firstcert_auth_session_reader','SET') and
      pg_has_role('firstcert_ci_learner_login','firstcert_learner_reader','SET') and
      not pg_has_role('firstcert_ci_session_login','firstcert_learner_reader','SET') and
      not pg_has_role('firstcert_ci_learner_login','firstcert_auth_session_reader','SET')
    ) as ok`,
  },
  {
    id: "append_only_triggers_four_enabled",
    sql: `select (count(*)=4 and bool_and(t.tgenabled='O')) as ok
      from pg_trigger t join pg_class c on c.oid=t.tgrelid
      join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='firstcert_private' and not t.tgisinternal
        and t.tgname in (
          'fc_instruction_events_no_modify','fc_instruction_events_no_truncate',
          'fc_audit_events_no_modify','fc_audit_events_no_truncate'
        )`,
  },
  {
    id: "evidence_trigger_invoker_not_public",
    sql: `select (not p.prosecdef and
      not has_function_privilege('anon',p.oid,'EXECUTE') and
      not has_function_privilege('authenticated',p.oid,'EXECUTE')) as ok
      from pg_proc p
      where p.oid='firstcert_private.reject_evidence_mutation()'::regprocedure`,
  },
  {
    id: "reader_no_security_definer_policy_helpers",
    sql: `select not exists(
      select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
      where n.nspname='firstcert_private' and p.prosecdef
    ) as ok`,
  },
]);

export async function auditLearnerDatabase(readonlyQuery) {
  if (typeof readonlyQuery !== "function") {
    throw new TypeError("A read-only SQL query function is required");
  }
  const findings = [];
  for (const check of PREFLIGHT_CHECKS) {
    try {
      const result = await readonlyQuery(check.sql);
      if (result?.rows?.length === 1 && result.rows[0]?.ok === true) {
        findings.push({ id: check.id, status: "PASS" });
      } else {
        findings.push({ id: check.id, status: "FAIL" });
      }
    } catch {
      // Do not reveal potentially sensitive DB server errors or connection details.
      findings.push({ id: check.id, status: "ERROR" });
    }
  }
  return Object.freeze({
    status: findings.every(item => item.status === "PASS") ? "PASS" : "BLOCKED",
    checked: findings.length,
    findings: Object.freeze(findings.map(x => Object.freeze(x))),
    // Even a perfect disposable SQL contract is not a go-live authority.
    productionReady: false,
  });
}
