-- FirstCert FUTURE READER ACCESS DESIGN DRAFT — UNAPPLIED / NONPRODUCTION.
-- Execute only AFTER learner-storage-draft.sql in a disposable test DB.
-- No real Supabase project or learner accounts are configured.
--
-- This creates a deliberately NOLOGIN, NOBYPASSRLS database role.
-- It is NOT a Supabase Auth user, a public Data API grant, or authentication.
-- The 3 SELECT policies below assume auth.uid() is supplied by a VERIFIED
-- server-side user session / signed JWT. In disposable CI only, auth.uid()
-- is mocked from a synthetic request.jwt.claim.sub setting.
-- A caller who can directly SET arbitrary JWT claims in SQL can impersonate
-- someone else; DO NOT expose this role/connection to browsers or users.
--
-- Before ANY real use: independently verify JWT/session on the server,
-- confirm current regulatory authorization, design safe pooling/transactions,
-- test hosted Supabase roles and grants, and review who may SET ROLE.
-- This draft intentionally grants NO write privileges of any kind.

create role firstcert_learner_reader nologin noinherit nobypassrls;

grant usage on schema firstcert_private to firstcert_learner_reader;
grant usage on schema auth to firstcert_learner_reader;
grant execute on function auth.uid() to firstcert_learner_reader;

-- Narrow column-level reads, omitting verification actors/receipts and
-- excluding all exam, reporting, instruction and audit evidence tables.
grant select (user_id, state, created_at)
  on firstcert_private.learner_accounts to firstcert_learner_reader;
grant select (id, learner_id, course_version, state, started_at, created_at, updated_at)
  on firstcert_private.enrollments to firstcert_learner_reader;
grant select (enrollment_id, lesson_id, reviewed_at, source)
  on firstcert_private.lesson_reviews to firstcert_learner_reader;

-- No policies for anon or authenticated; the existing private schema
-- explicitly revokes their privileges. No grants to service_role.
create policy fc_reader_own_account
  on firstcert_private.learner_accounts for select
  to firstcert_learner_reader
  using (user_id = (select auth.uid()));

create policy fc_reader_own_enrollment
  on firstcert_private.enrollments for select
  to firstcert_learner_reader
  using (learner_id = (select auth.uid()));

create policy fc_reader_own_lesson_reviews
  on firstcert_private.lesson_reviews for select
  to firstcert_learner_reader
  using (
    exists (
      select 1 from firstcert_private.enrollments as e
      where e.id = lesson_reviews.enrollment_id
        and e.learner_id = (select auth.uid())
    )
  );

-- Every other table remains entirely inaccessible to this reader role.
-- In particular: no answers, exam score, reporting receipt, evidence events,
-- audit rows, course approval metadata, insert, update, delete or truncate.
