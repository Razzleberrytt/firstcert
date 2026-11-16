import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const read = path => readFileSync(path, "utf8");
const sql = read("design/learner-read-access-draft.sql");
const base = read("design/learner-storage-draft.sql");
const probe = read("scripts/learner-db-smoke.mjs");
const fixture = read("tests/fixtures/learner-db-bootstrap.sql");

test("future learner reader remains a separate, unapplied and strictly private design", () => {
  assert.match(sql, /DESIGN DRAFT — UNAPPLIED/);
  assert.match(sql, /nologin noinherit nobypassrls/i);
  assert.match(sql, /grant usage on schema firstcert_private to firstcert_learner_reader/);
  assert.match(sql, /grant select \(user_id, state, created_at\)/);
  assert.match(sql, /grant select \(id, learner_id, course_version, state, started_at, created_at, updated_at\)/);
  assert.match(sql, /grant select \(enrollment_id, lesson_id, reviewed_at, source\)/);
  assert.match(sql, /to firstcert_learner_reader/);
  assert.doesNotMatch(sql, /grant (?:all|insert|update|delete|truncate)\b/i);
  assert.doesNotMatch(sql, /to\s+(anon|authenticated|service_role)\s*;/i);
  assert.doesNotMatch(sql, /security definer|create view|create extension|alter role.*login/i);
  assert.doesNotMatch(base, /grant .* firstcert_learner_reader|create policy fc_reader_own_/i);
});

test("row ownership policies require a trusted authenticated subject and related enrollment", () => {
  assert.match(sql, /create policy fc_reader_own_account/);
  assert.match(sql, /create policy fc_reader_own_enrollment/);
  assert.match(sql, /create policy fc_reader_own_lesson_reviews/);
  assert.match(sql, /user_id = \(select auth\.uid\(\)\)/);
  assert.match(sql, /learner_id = \(select auth\.uid\(\)\)/);
  assert.match(sql, /exists \(/);
  assert.match(sql, /e\.id = lesson_reviews\.enrollment_id/);
  assert.match(fixture, /create function auth\.uid\(\)/);
  assert.match(fixture, /request\.jwt\.claim\.sub/);
  assert.match(sql, /A caller who can directly SET arbitrary JWT claims/);
});

test("disposable SQL CI verifies actual two-subject and no-subject isolation", () => {
  assert.match(probe, /design\/learner-read-access-draft\.sql/);
  assert.match(probe, /two-learner RLS isolation/);
  assert.match(probe, /reader sees exactly its own account/);
  assert.match(probe, /reader sees exactly its own enrollment/);
  assert.match(probe, /reader sees exactly its own lesson review/);
  assert.match(probe, /fails closed without a verified subject claim/);
  assert.match(probe, /reader cannot SELECT \* and accidentally expose omitted columns/);
  assert.match(probe, /reader cannot fetch qualifying exam attempts/);
  assert.match(probe, /reader cannot mutate enrollment status/);
  assert.match(probe, /reader cannot delete its own or another learner/);
  assert.match(probe, /role \+ " still cannot access the private schema"/);
  assert.doesNotMatch(sql, /issueCertificate|sendRoster|grant select\s+on\s+firstcert_private\.audit_events/i);
});
