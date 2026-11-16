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
