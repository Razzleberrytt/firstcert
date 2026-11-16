-- Strictly temporary CI harness, NEVER a production migration.
-- Models Supabase role and Auth table names using synthetic, non-personal IDs.
-- FirstCert code has no production database connection.
create role anon nologin;
create role authenticated nologin;
create role rls_probe nologin;
create schema auth;
create table auth.users (
  id uuid primary key
);
insert into auth.users (id) values
  ('00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000002');

-- Disposable CI stand-in for Supabase Auth's auth.uid() helper.
-- This DOES NOT validate a JWT. Only a trusted gateway can provide real
-- authenticated identity; arbitrary SQL clients can change this claim.
create function auth.uid()
returns uuid
language sql
stable
set search_path = ''
as $firstcert_ci_uid$
  select nullif(pg_catalog.current_setting('request.jwt.claim.sub', true), '')::uuid;
$firstcert_ci_uid$;
