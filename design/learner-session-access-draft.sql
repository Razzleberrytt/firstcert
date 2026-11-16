-- FUTURE FIRSTCERT AUTH SESSION CHECKER DESIGN — UNAPPLIED.
-- Works ONLY with the synthetic disposable PostgreSQL auth.sessions fixture
-- until tested against an independently approved Supabase Auth project.
--
-- Never make this role LOGIN, grant it to anon/authenticated/browser roles,
-- or expose its connection / auth schema to the Supabase Data API.
-- A trusted backend with narrowly limited SET ROLE permission is necessary.
-- Hosted Supabase auth.sessions RLS and ownership may differ and must be
-- assessed before any production migration or session-lookup use.

create role firstcert_auth_session_reader nologin noinherit nobypassrls;
grant usage on schema auth to firstcert_auth_session_reader;
grant select (id, user_id, not_after) on auth.sessions
  to firstcert_auth_session_reader;

-- Do NOT grant access to auth.users, auth refresh tokens, email identities,
-- MFA factors, other auth tables, or any FirstCert private learner records.
-- The role cannot change or truncate sessions.
