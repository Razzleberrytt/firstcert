// Offline private NONCREDIT instructor review packet. No network or learner data.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";

function loadSource(path, imports = {}) {
  const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  new Function("require", "module", "exports", js)(name => {
    if (!Object.hasOwn(imports, name)) throw Error("Unexpected source import: " + name);
    return imports[name];
  }, loaded, loaded.exports);
  return loaded.exports;
}

export function loadInstructorQuestionBank() {
  const curriculum = loadSource("lib/course/curriculum.ts");
  return loadSource("lib/course/practice-exam.ts", { "./curriculum": curriculum }).PRACTICE_QUESTIONS;
}

export function createInstructorReviewPacket() {
  const curriculum = loadSource("lib/course/curriculum.ts");
  const questions = loadInstructorQuestionBank();
  const { PRACTICE_EVIDENCE: evidence, QUESTION_SOURCE_CATALOG: sources,
    PRACTICE_EVIDENCE_REVIEW_DATE: sourceReviewDate } = loadSource("lib/course/practice-evidence.ts");
  const questionIds = new Set(questions.map(q => q.id));
  const evidenceById = new Map(evidence.map(e => [e.questionId, e]));
  const sourceIds = new Set(sources.map(s => s.id));
  if (questions.length !== 40 || questionIds.size !== questions.length ||
      evidence.length !== questions.length || evidenceById.size !== evidence.length ||
      sourceIds.size !== sources.length ||
      evidence.some(e => !questionIds.has(e.questionId) || !e.sourceIds.length ||
        e.sourceIds.some(id => !sourceIds.has(id)))) {
    throw Error("Review packet source coverage mismatch");
  }
  return {
    schemaVersion: 1,
    classification: "PRIVATE NONCREDIT — NOT TABC APPROVED",
    courseVersion: curriculum.COURSE_VERSION,
    sourceReviewDate,
    reviewStatus: "pending independent review",
    reviewer: { name: null, qualifications: null, reviewDate: null },
    instructions: [
      "Review each question independently; select the best option before consulting the server-side answer key.",
      "Check source currency and factual accuracy, clarity, fairness, practical relevance, and distractor quality.",
      "Record evidence and proposed edits; leave unresolved editorial holds open.",
      "Do not treat reviewer acceptance as regulatory authorization or psychometric validation.",
    ],
    sources: sources.map(s => ({ id: s.id, title: s.title, url: s.url })),
    items: questions.map(q => {
      const e = evidenceById.get(q.id);
      return {
        id: q.id, lessonId: q.lessonId, prompt: q.prompt, options: [...q.options],
        evidenceKind: e.kind, sourceIds: [...e.sourceIds], existingHold: e.hold,
        review: {
          independentBestOptionIndex: null, factualAccuracy: null, clarity: null,
          fairness: null, practicalRelevance: null, distractorQuality: null,
          disposition: "pending", evidenceChecked: null, proposedRevision: null, notes: null,
        },
      };
    }),
  };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  process.stdout.write(JSON.stringify(createInstructorReviewPacket(), null, 2) + "\n");
}
