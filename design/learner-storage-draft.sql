-- FirstCert learner data DESIGN DRAFT ONLY.
-- Not a live migration. DO NOT apply before written TABC authorization,
-- owner-approved database provisioning, legal/privacy review, and RLS testing.
-- Designed for Supabase Postgres 15+; no actual Supabase project is connected.
--
-- SECURITY MODEL
-- - Only private, non-exposed schema; NO grants to anon/authenticated users.
-- - All tables use RLS by default as defense in depth.
-- - Server-only application service will need explicit privileged access reviewed
--   separately; do not expose or ship any service key to the browser.
-- - An Auth user ID is a reference, NOT permission to take a regulated course.

create schema if not exists firstcert_private;
revoke all on schema firstcert_private from public, anon, authenticated;

create table if not exists firstcert_private.course_versions (
  id text primary key,
  content_digest_sha256 text not null
    check (content_digest_sha256 ~ '^[0-9a-f]{64}$'),
  state text not null default 'draft'
    check (state in ('draft', 'submitted_for_review', 'authorized', 'retired')),
  provider_approval_reference text,
  curriculum_approval_reference text,
  approval_document_date date,
  approved_delivery_model_reference text,
  created_at timestamptz not null default now(),
  check (state <> 'authorized' or (
    nullif(btrim(provider_approval_reference), '') is not null
    and nullif(btrim(curriculum_approval_reference), '') is not null
    and nullif(btrim(approved_delivery_model_reference), '') is not null
    and approval_document_date is not null
  ))
);

-- Minimal identity; no duplicate names, SSNs, birth dates or payment data.
-- Authentication itself belongs to Supabase Auth and is NOT configured by this draft.
create table if not exists firstcert_private.learner_accounts (
  user_id uuid primary key references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  state text not null default 'review_only'
    check (state in ('review_only', 'enabled', 'suspended', 'closed'))
);

create table if not exists firstcert_private.enrollments (
  id uuid primary key default gen_random_uuid(),
  learner_id uuid not null references firstcert_private.learner_accounts(user_id) on delete restrict,
  course_version text not null references firstcert_private.course_versions(id) on delete restrict,
  state text not null default 'draft'
    check (state in ('draft', 'enrolled', 'in_progress', 'review_required',
                     'course_completion_verified', 'voided')),
  started_at timestamptz,
  verified_completion_at timestamptz,
  verified_by uuid references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, learner_id),
  check ((state = 'course_completion_verified') =
    (verified_completion_at is not null and verified_by is not null)),
  check (verified_completion_at is null or
    (started_at is not null and verified_completion_at >= started_at))
);
create index if not exists fc_enrollments_user_idx
  on firstcert_private.enrollments (learner_id, created_at desc);

-- This table records a claim of lesson review, NOT verified classroom time.
create table if not exists firstcert_private.lesson_reviews (
  enrollment_id uuid not null references firstcert_private.enrollments(id) on delete restrict,
  lesson_id text not null check (lesson_id ~ '^[a-z][a-z0-9_-]{1,63}$'),
  observed_by uuid references auth.users(id) on delete restrict,
  reviewed_at timestamptz not null default now(),
  source text not null
    check (source in ('authorized_instructor', 'verified_server_session')),
  primary key (enrollment_id, lesson_id)
);

-- Append-only evidence event envelope for *future approved* delivery.
-- Capturing an event still does not prove attention or legal instructional time.
create table if not exists firstcert_private.instruction_events (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references firstcert_private.enrollments(id) on delete restrict,
  actor_id uuid references auth.users(id) on delete restrict,
  event_type text not null check (event_type in (
    'session_started', 'activity_acknowledged', 'session_ended',
    'instructor_attested', 'session_invalidated'
  )),
  lesson_id text,
  server_received_at timestamptz not null default now(),
  evidence_source text not null
    check (evidence_source in ('trusted_server', 'approved_instructor')),
  evidence_digest_sha256 text check (
    evidence_digest_sha256 is null or evidence_digest_sha256 ~ '^[0-9a-f]{64}$'
  ),
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object')
);
create index if not exists fc_instruction_events_enrollment_idx
  on firstcert_private.instruction_events (enrollment_id, server_received_at);

-- A production exam engine must be separately designed and approved.
-- Do not store answer keys in browser-readable data or accept a client score.
create table if not exists firstcert_private.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null references firstcert_private.enrollments(id) on delete restrict,
  attempt_no integer not null check (attempt_no between 1 and 2),
  state text not null default 'started'
    check (state in ('started', 'submitted', 'graded', 'invalidated', 'needs_review')),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  graded_at timestamptz,
  score_percent integer check (score_percent between 0 and 100),
  outcome text not null default 'pending'
    check (outcome in ('pending', 'passed', 'failed', 'invalidated')),
  exam_blueprint_digest_sha256 text not null
    check (exam_blueprint_digest_sha256 ~ '^[0-9a-f]{64}$'),
  graded_by uuid references auth.users(id) on delete restrict,
  unique (enrollment_id, attempt_no),
  check (state <> 'graded' or
    (submitted_at is not null and graded_at is not null
      and score_percent is not null and outcome in ('passed', 'failed'))),
  check (state <> 'started' or
    (submitted_at is null and graded_at is null and score_percent is null
      and outcome = 'pending'))
);

-- A provider roster has an independent lifecycle; no permit-issuance column.
create table if not exists firstcert_private.provider_reporting (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid not null unique
    references firstcert_private.enrollments(id) on delete restrict,
  state text not null default 'not_queued'
    check (state in ('not_queued', 'queued', 'transmitted',
                     'accepted', 'rejected', 'manual_review')),
  created_at timestamptz not null default now(),
  transmitted_at timestamptz,
  accepted_at timestamptz,
  state_receipt_reference text,
  last_error_code text,
  check (state <> 'transmitted' or transmitted_at is not null),
  check (state <> 'accepted' or
    (transmitted_at is not null and accepted_at is not null
      and nullif(btrim(state_receipt_reference), '') is not null))
);

-- Append-only internal audit trail. Application-level identity and trusted
-- actor attribution remain required; SQL triggers below block ordinary
-- UPDATE/DELETE/TRUNCATE, not privileged trigger disabling or forged INSERTs.
create table if not exists firstcert_private.audit_events (
  id bigint generated always as identity primary key,
  enrollment_id uuid references firstcert_private.enrollments(id) on delete restrict,
  actor_id uuid references auth.users(id) on delete restrict,
  action text not null check (length(action) between 3 and 100),
  occurred_at timestamptz not null default now(),
  event_data jsonb not null default '{}'::jsonb
    check (jsonb_typeof(event_data) = 'object')
);
create index if not exists fc_audit_events_enrollment_idx
  on firstcert_private.audit_events (enrollment_id, occurred_at);

-- Enforce append-only evidence in ordinary SQL DML. Privileged owners and
-- superusers can still disable triggers: this is NOT cryptographic tamper
-- evidence, legal immutability, or a substitute for off-site audit replication.
-- In particular TRUNCATE bypasses row triggers, so reject it explicitly.
create or replace function firstcert_private.reject_evidence_mutation()
returns trigger
language plpgsql
set search_path = ''
as $firstcert_guard$
begin
  raise exception 'FirstCert append-only evidence cannot be %: %', tg_op, tg_table_name
    using errcode = '55000';
end;
$firstcert_guard$;

revoke all privileges on function firstcert_private.reject_evidence_mutation()
  from public, anon, authenticated;

drop trigger if exists fc_instruction_events_no_modify
  on firstcert_private.instruction_events;
create trigger fc_instruction_events_no_modify
  before update or delete on firstcert_private.instruction_events
  for each row execute function firstcert_private.reject_evidence_mutation();

drop trigger if exists fc_instruction_events_no_truncate
  on firstcert_private.instruction_events;
create trigger fc_instruction_events_no_truncate
  before truncate on firstcert_private.instruction_events
  for each statement execute function firstcert_private.reject_evidence_mutation();

drop trigger if exists fc_audit_events_no_modify
  on firstcert_private.audit_events;
create trigger fc_audit_events_no_modify
  before update or delete on firstcert_private.audit_events
  for each row execute function firstcert_private.reject_evidence_mutation();

drop trigger if exists fc_audit_events_no_truncate
  on firstcert_private.audit_events;
create trigger fc_audit_events_no_truncate
  before truncate on firstcert_private.audit_events
  for each statement execute function firstcert_private.reject_evidence_mutation();

-- Defense in depth: all database tables require RLS, including private schema.
alter table firstcert_private.course_versions enable row level security;
alter table firstcert_private.learner_accounts enable row level security;
alter table firstcert_private.enrollments enable row level security;
alter table firstcert_private.lesson_reviews enable row level security;
alter table firstcert_private.instruction_events enable row level security;
alter table firstcert_private.exam_attempts enable row level security;
alter table firstcert_private.provider_reporting enable row level security;
alter table firstcert_private.audit_events enable row level security;

revoke all privileges on all tables in schema firstcert_private from public, anon, authenticated;
revoke all privileges on all sequences in schema firstcert_private from public, anon, authenticated;

-- Explicitly no policies or grants for clients. Future server endpoints should
-- read trusted auth identity, check regulatory gates, and write transactionally.
-- A service_role/BYPASSRLS key in browser code would invalidate this design.
