import { COURSE_LESSONS, COURSE_VERSION, TOTAL_PLANNED_MINUTES } from "./curriculum";
import { INSTRUCTOR_AGENDA, TOTAL_AGENDA_MINUTES } from "./instructor-agenda";

export const REHEARSAL_SCHEMA_VERSION = 1;
export const REHEARSAL_STORAGE_KEY = "firstcert:rehearsal:" + COURSE_VERSION;

export type RehearsalRecord = {
  segmentKey: string;
  elapsedSeconds: number;
  recordedAt: string;
  note: string;
};

export function rehearsalSegments() {
  return INSTRUCTOR_AGENDA.flatMap(unit => {
    const lesson = COURSE_LESSONS.find(item => item.id === unit.lessonId);
    if (!lesson) throw new Error("Orphan rehearsal agenda");
    return unit.segments.map((segment, index) => ({
      segmentKey: unit.lessonId + ":" + index,
      lessonId: unit.lessonId,
      lessonTitle: lesson.title,
      index,
      ...segment,
    }));
  });
}

function isRehearsalRecord(value: unknown): value is RehearsalRecord {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.segmentKey === "string" &&
    typeof record.elapsedSeconds === "number" &&
    Number.isInteger(record.elapsedSeconds) &&
    record.elapsedSeconds > 0 && record.elapsedSeconds <= 8 * 3600 &&
    typeof record.recordedAt === "string" &&
    Number.isFinite(Date.parse(record.recordedAt)) &&
    typeof record.note === "string" && record.note.length <= 1000;
}

/** Strictly local demo evidence; a signed-in learner could never use this to earn credit. */
export function normalizeRehearsalRecords(input: unknown): RehearsalRecord[] {
  if (!Array.isArray(input) || input.length > rehearsalSegments().length) {
    throw new Error("Invalid rehearsal record collection");
  }
  const allowed = new Set(rehearsalSegments().map(s => s.segmentKey));
  const seen = new Set<string>();
  for (const row of input) {
    if (!isRehearsalRecord(row) || !allowed.has(row.segmentKey) || seen.has(row.segmentKey)) {
      throw new Error("Invalid, duplicate or unknown rehearsal segment");
    }
    seen.add(row.segmentKey);
  }
  return input as RehearsalRecord[];
}

export function rehearsalSummary(input: unknown) {
  const records = normalizeRehearsalRecords(input);
  const segments = rehearsalSegments();
  const byKey = new Map(records.map(row => [row.segmentKey, row]));
  const captured = segments.flatMap(segment => {
    const row = byKey.get(segment.segmentKey);
    return row ? [{
      ...segment, elapsedSeconds: row.elapsedSeconds, note: row.note,
      recordedAt: row.recordedAt,
      deltaSeconds: row.elapsedSeconds - segment.minutes * 60,
    }] : [];
  });
  const seconds = captured.reduce((total, item) => total + item.elapsedSeconds, 0);
  const plannedMeasuredSeconds = captured.reduce((total, item) => total + item.minutes * 60, 0);
  return {
    courseVersion: COURSE_VERSION,
    schemaVersion: REHEARSAL_SCHEMA_VERSION,
    previewOnly: true as const,
    actualTrainingMinutesVerified: false as const,
    regulatoryApproval: false as const,
    totalSegments: segments.length,
    recordedSegments: records.length,
    complete: segments.length === records.length,
    totalPlannedMinutes: TOTAL_PLANNED_MINUTES,
    agendaPlannedMinutes: TOTAL_AGENDA_MINUTES,
    plannedForRecordedMinutes: plannedMeasuredSeconds / 60,
    recordedMinutes: Math.round(seconds / 6) / 10,
    varianceForRecordedMinutes: Math.round((seconds - plannedMeasuredSeconds) / 6) / 10,
    segments: captured,
  };
}
