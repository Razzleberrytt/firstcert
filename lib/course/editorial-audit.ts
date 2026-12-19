import { COURSE_LESSONS, COURSE_VERSION, TOTAL_PLANNED_MINUTES } from "./curriculum";
import { INSTRUCTOR_AGENDA, TOTAL_AGENDA_MINUTES, checkAgendaAlignment } from "./instructor-agenda";
import { FACILITATOR_GUIDES } from "./facilitator-guides";
import { LESSON_CHECKS } from "./lesson-checks";
import { COURSE_SCENARIOS } from "./decision-lab";
import { PRACTICE_QUESTIONS } from "./practice-exam";
import { practiceQuestionQuality, DISTRACTOR_REVISION_DATE } from "./practice-question-quality";
import { COMPETENCY_PROBES } from "./competency-probes";
import { PRACTICE_EVIDENCE, QUESTION_SOURCE_CATALOG, PRACTICE_EVIDENCE_REVIEW_DATE } from "./practice-evidence";

/** Crosswalk candidates for review, NOT a certification finding or complete legal interpretation. */
export type EvidenceAnchor = { lessonId: string; heading: string };
export type ReviewTopic = {
  id: string;
  topic: string;
  group: "Instructional topic" | "Tennessee-specific topic" | "Regulatory review topic";
  anchors: readonly EvidenceAnchor[];
};

export const EDITORIAL_TOPICS: readonly ReviewTopic[] = [
  {
    "id": "alcohol-brain",
    "topic": "Alcohol and nervous-system effects",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "bac",
        "heading": "Ethanol and the nervous system"
      },
      {
        "lessonId": "impairment",
        "heading": "Signs to observe"
      }
    ]
  },
  {
    "id": "blood-alcohol",
    "topic": "Blood alcohol concentration, dose, absorption, metabolism",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "bac",
        "heading": "What BAC actually measures"
      },
      {
        "lessonId": "bac",
        "heading": "Absorption and the influence of food"
      },
      {
        "lessonId": "bac",
        "heading": "Dose, strength, and speed"
      }
    ]
  },
  {
    "id": "behavior",
    "topic": "Observable signs of intoxication and tolerance",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "impairment",
        "heading": "Signs to observe"
      },
      {
        "lessonId": "impairment",
        "heading": "A person's tolerance does not make service safe"
      }
    ]
  },
  {
    "id": "drug-interactions",
    "topic": "Alcohol interactions with medications or other drugs",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "impairment",
        "heading": "Combining substances"
      }
    ]
  },
  {
    "id": "intervention",
    "topic": "Early intervention and preventing alcohol-related harm",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "monitoring",
        "heading": "Intervention points"
      },
      {
        "lessonId": "monitoring",
        "heading": "Begin at the first contact"
      }
    ]
  },
  {
    "id": "id-checking",
    "topic": "Age verification, acceptable ID, suspect documents",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "identification",
        "heading": "The legal age distinction"
      },
      {
        "lessonId": "identification",
        "heading": "The check itself"
      },
      {
        "lessonId": "identification",
        "heading": "Types of identification"
      }
    ]
  },
  {
    "id": "underage-refusal",
    "topic": "Stopping suspected underage alcohol service and sharing",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "refusal",
        "heading": "Underage refusal"
      },
      {
        "lessonId": "identification",
        "heading": "Group service and third-party sales"
      }
    ]
  },
  {
    "id": "intoxicated-refusal",
    "topic": "Nonconfrontational refusal of additional alcohol",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "refusal",
        "heading": "A calm refusal structure"
      },
      {
        "lessonId": "refusal",
        "heading": "Threats and aggressive behavior"
      }
    ]
  },
  {
    "id": "escalation-emergency",
    "topic": "Safety escalation and potential alcohol overdose",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "impairment",
        "heading": "Recognizing possible alcohol overdose"
      },
      {
        "lessonId": "scenarios",
        "heading": "Scenario: possible overdose"
      }
    ]
  },
  {
    "id": "state-rules",
    "topic": "TABC, RLPS, role eligibility, separate permits",
    "group": "Tennessee-specific topic",
    "anchors": [
      {
        "lessonId": "tennessee",
        "heading": "TABC and RLPS"
      },
      {
        "lessonId": "tennessee",
        "heading": "Who must be trained"
      }
    ]
  },
  {
    "id": "provider-process",
    "topic": "Approved provider requirements, exams and reporting distinctions",
    "group": "Tennessee-specific topic",
    "anchors": [
      {
        "lessonId": "tennessee",
        "heading": "Training provider requirements"
      },
      {
        "lessonId": "tennessee",
        "heading": "Exam and reassessment"
      },
      {
        "lessonId": "responsibility",
        "heading": "Three distinct records"
      }
    ]
  },
  {
    "id": "instructor-model",
    "topic": "Delivery model and instructional duration still unresolved",
    "group": "Regulatory review topic",
    "anchors": [
      {
        "lessonId": "tennessee",
        "heading": "Duration conflict: disclose and seek a decision in the application"
      }
    ]
  },
  {
    "id": "coworker-handoff",
    "topic": "Team coordination and factual incident notes",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "monitoring",
        "heading": "Team coordination"
      },
      {
        "lessonId": "impairment",
        "heading": "Record observations, not diagnoses"
      }
    ]
  },
  {
    "id": "safe-departure",
    "topic": "Safe transportation and de-escalation",
    "group": "Instructional topic",
    "anchors": [
      {
        "lessonId": "refusal",
        "heading": "Safe departure"
      },
      {
        "lessonId": "refusal",
        "heading": "A calm refusal structure"
      }
    ]
  }
];

/** Official program authorization and operational requirements are unresolved. */
export const RELEASE_BLOCKERS = [
  {
    "gate": "G0",
    "title": "Regulatory duration and online format",
    "detail": "Obtain written TABC interpretation of 0100-08 .02(7) five-hour definition vs .04(1)(d)(1) three-and-one-half-hour requirement and permitted online teaching/supervision.",
    "status": "unresolved"
  },
  {
    "gate": "G2",
    "title": "Provider and curriculum authorization",
    "detail": "Get the required provider/course/instructor authorizations, approved instructional materials, and version-specific permission to deliver instruction.",
    "status": "unresolved"
  },
  {
    "gate": "G2",
    "title": "Measured course delivery",
    "detail": "Pilot sessions with approved instructors or experts; establish actual, accessible teaching duration and verifiable instructional attendance.",
    "status": "unresolved"
  },
  {
    "gate": "G2",
    "title": "Learner identity and records",
    "detail": "Implement consent/privacy, real learner login, immutable event-backed attendance evidence, retention, backup and data-subject procedures.",
    "status": "unresolved"
  },
  {
    "gate": "G2",
    "title": "Qualifying examination",
    "detail": "Establish accepted exam administration, secure item delivery, identity verification, 70% policy/retake safeguards and independent audit.",
    "status": "unresolved"
  },
  {
    "gate": "G3",
    "title": "TABC provider reporting",
    "detail": "Confirm state-side roster interface, $15 fee mechanics, accepted receipt and reconciliation status; submission is not permit issuance.",
    "status": "unresolved"
  },
  {
    "gate": "G4",
    "title": "Secure commercial hosting",
    "detail": "Deploy to permitted commercial infrastructure with domain/TLS, private reviewer controls and rate limiting; complete security/operational QA.",
    "status": "unresolved"
  },
  {
    "gate": "G4",
    "title": "Payments, refunds and consumer terms",
    "detail": "Verify lawful pricing, processor integration, refunds, tax/privacy obligations and support before collecting student payments.",
    "status": "unresolved"
  }
] as const;

export function countWords(value: string): number {
  return (value.trim().match(/\S+/g) || []).length;
}

export type LessonInventory = {
  lessonId: string;
  title: string;
  plannedMinutes: number;
  coreWrittenWords: number;
  estimatedSilentReadingMinutes: number;
  sourceCount: number;
  teachingSections: number;
  agendaSegments: number;
  knowledgeChecks: number;
  practiceQuestions: number;
  facilitatorDemonstrations: number;
  roleplays: number;
  misconceptions: number;
  decisionLabCases: number;
  unverifiedInstructionTime: true;
};

export function courseEditorialAudit() {
  const inventory: LessonInventory[] = COURSE_LESSONS.map(lesson => {
    const agenda = INSTRUCTOR_AGENDA.find(a => a.lessonId === lesson.id);
    const guide = FACILITATOR_GUIDES.find(g => g.lessonId === lesson.id);
    const checks = LESSON_CHECKS.find(g => g.lessonId === lesson.id);
    const coreWrittenWords = countWords([
      lesson.objective, ...lesson.sections.map(s => s.heading + " " + s.body),
      lesson.exercise.prompt, lesson.exercise.modelResponse,
    ].join(" "));
    return {
      lessonId: lesson.id,
      title: lesson.title,
      plannedMinutes: lesson.plannedMinutes,
      coreWrittenWords,
      // An editing heuristic, NOT teaching time or an attendance claim.
      estimatedSilentReadingMinutes: Math.round(coreWrittenWords / 180 * 10) / 10,
      sourceCount: lesson.sources.length,
      teachingSections: lesson.sections.length,
      agendaSegments: agenda?.segments.length ?? 0,
      knowledgeChecks: checks?.questions.length ?? 0,
      practiceQuestions: PRACTICE_QUESTIONS.filter(q => q.lessonId === lesson.id).length,
      facilitatorDemonstrations: guide ? 1 : 0,
      roleplays: guide?.roleplays.length ?? 0,
      misconceptions: guide?.misconceptions.length ?? 0,
      decisionLabCases: COURSE_SCENARIOS.filter(s => s.lessonId === lesson.id).length,
      unverifiedInstructionTime: true as const,
    };
  });

  const crosswalk = EDITORIAL_TOPICS.map(t => {
    const anchors = t.anchors.map(a => {
      const lesson = COURSE_LESSONS.find(l => l.id === a.lessonId);
      return {
        ...a,
        title: lesson?.title ?? null,
        found: !!lesson?.sections.some(section => section.heading === a.heading),
        sourceUrls: lesson?.sources ?? [],
      };
    });
    return { id: t.id, topic: t.topic, group: t.group, anchors,
      mapped: anchors.length > 0 && anchors.every(a => a.found),
      verifiedByAuthority: false as const,
    };
  });
  // A mapped lesson heading is not proof a question assesses a competency.
  // These associations expose question gaps and give a reviewer an observable
  // teaching prompt, rather than claiming mastery or state authorization.
  const competencyAudit = COMPETENCY_PROBES.map(probe => {
    const topic = EDITORIAL_TOPICS.find(t => t.id === probe.topicId);
    const questionLinks = probe.practiceQuestionIds.map(id => {
      const question = PRACTICE_QUESTIONS.find(q => q.id === id);
      return {
        id,
        lessonId: question?.lessonId ?? null,
        prompt: question?.prompt ?? null,
        found: !!question,
      };
    });
    const validCount = questionLinks.filter(q => q.found).length;
    return {
      topicId: probe.topicId,
      topic: topic?.topic ?? null,
      observableSkill: probe.observableSkill,
      reviewerPrompt: probe.reviewerPrompt,
      rubric: probe.rubric,
      questionLinks,
      status: !topic || questionLinks.some(q => !q.found) ? "broken" as const
        : validCount === 0 ? "unassessed" as const
        : validCount === 1 ? "thin" as const : "linked" as const,
      assessedByAuthority: false as const,
      observedLearnerPerformance: false as const,
      questionLinkIsValidation: false as const,
    };
  });
  const referencedQuestionIds = new Set(COMPETENCY_PROBES.flatMap(p => p.practiceQuestionIds));
  const unlinkedQuestionIds = PRACTICE_QUESTIONS.filter(q => !referencedQuestionIds.has(q.id)).map(q => q.id);
  const coverageGaps = competencyAudit.filter(c => c.status !== "linked").map(c => ({
    topicId: c.topicId, topic: c.topic, status: c.status,
    questionCount: c.questionLinks.filter(q => q.found).length,
  }));
  // This trace is editorial-only. A matching source is not a content validity,
  // legal compliance or psychometric finding; no answer-key fields are returned.
  const sourceIndex = new Map(QUESTION_SOURCE_CATALOG.map(src => [src.id, src]));
  const evidenceIndex = new Map(PRACTICE_EVIDENCE.map(item => [item.questionId, item]));
  const questionEvidence = PRACTICE_QUESTIONS.map(q => {
    const item = evidenceIndex.get(q.id);
    return {
      questionId: q.id,
      lessonId: q.lessonId,
      prompt: q.prompt,
      basis: item?.kind ?? "missing",
      hold: item?.hold ?? "missing",
      editorialNote: item?.editorialNote ?? "MISSING SOURCE TRACE",
      sources: (item?.sourceIds ?? []).map(id => {
        const source = sourceIndex.get(id);
        return { id, title: source?.title ?? "Missing source", url: source?.url ?? null,
          scope: source?.scope ?? null, found: !!source };
      }),
      mapped: !!item && item.sourceIds.length > 0 && item.sourceIds.every(id => sourceIndex.has(id)),
      editorialOnly: true as const,
      validatedExamQuestion: false as const,
      stateApproved: false as const,
    };
  });
  const questionEvidenceHolds = questionEvidence.filter(item => item.hold !== "none");
  const questionQuality = practiceQuestionQuality(PRACTICE_QUESTIONS);
  const structuralAlerts: string[] = [...questionQuality.structuralProblems];
  if (PRACTICE_EVIDENCE.length !== PRACTICE_QUESTIONS.length ||
      new Set(PRACTICE_EVIDENCE.map(item => item.questionId)).size !== PRACTICE_EVIDENCE.length ||
      new Set(QUESTION_SOURCE_CATALOG.map(src => src.id)).size !== QUESTION_SOURCE_CATALOG.length ||
      questionEvidence.some(item => !item.mapped || item.editorialNote.length < 32) ||
      PRACTICE_EVIDENCE.some(item => !PRACTICE_QUESTIONS.some(q => q.id === item.questionId)) ||
      QUESTION_SOURCE_CATALOG.some(source => !source.url.startsWith("https://"))) {
    structuralAlerts.push("One or more practice questions lack valid editorial source evidence");
  }

  if (COMPETENCY_PROBES.length !== EDITORIAL_TOPICS.length ||
      new Set(COMPETENCY_PROBES.map(p => p.topicId)).size !== COMPETENCY_PROBES.length ||
      competencyAudit.some(p => p.status === "broken" ||
        p.rubric.length !== 3 || p.rubric.some(line => line.trim().length < 15) ||
        p.observableSkill.trim().length < 25 || p.reviewerPrompt.trim().length < 40) ||
      new Set(PRACTICE_QUESTIONS.map(q => q.id)).size !== PRACTICE_QUESTIONS.length) {
    structuralAlerts.push("Competency-to-topic or practice-question links are invalid");
  }

  if (!checkAgendaAlignment() || TOTAL_AGENDA_MINUTES !== TOTAL_PLANNED_MINUTES) {
    structuralAlerts.push("Planned instructor agenda and lesson duration do not agree");
  }
  if (crosswalk.some(t => !t.mapped)) {
    structuralAlerts.push("One or more proposed topic references point to missing lesson headings");
  }
  if (inventory.some(l => l.knowledgeChecks !== 3 ||
      l.practiceQuestions !== 5 || l.facilitatorDemonstrations !== 1 ||
      l.roleplays !== 2 || l.misconceptions !== 3 || l.agendaSegments < 4 || l.sourceCount === 0)) {
    structuralAlerts.push("One or more lessons lack the expected draft content components");
  }
  if (new Set(COURSE_LESSONS.map(x => x.id)).size !== COURSE_LESSONS.length) {
    structuralAlerts.push("Duplicate lesson identifiers");
  }
  return {
    version: COURSE_VERSION,
    purpose: "Private editorial crosswalk; NOT a TABC-approved curriculum, delivered class, or evidence of compliance",
    regulatoryApproval: false as const,
    actualInstructionMinutesVerified: false as const,
    officialCompletionAvailable: false as const,
    plannedMinutes: TOTAL_PLANNED_MINUTES,
    plannedAgendaMinutes: TOTAL_AGENDA_MINUTES,
    inventory,
    crosswalk,
    competencyAudit,
    questionEvidence,
    questionEvidenceHolds,
    questionQuality,
    distractorRevisionDate: DISTRACTOR_REVISION_DATE,
    sourceReviewDate: PRACTICE_EVIDENCE_REVIEW_DATE,
    coverageGaps,
    unlinkedQuestionIds,
    structuralAlerts,
    blockers: RELEASE_BLOCKERS,
    metrics: {
      lessonCount: COURSE_LESSONS.length,
      teachingSectionCount: inventory.reduce((a,b) => a + b.teachingSections, 0),
      coreWrittenWords: inventory.reduce((a,b) => a + b.coreWrittenWords, 0),
      practiceQuestionCount: PRACTICE_QUESTIONS.length,
      questionEvidenceMapped: questionEvidence.filter(item => item.mapped).length,
      questionEvidenceSources: QUESTION_SOURCE_CATALOG.length,
      questionEvidenceHoldCount: questionEvidenceHolds.length,
      knowledgeCheckCount: inventory.reduce((a,b) => a + b.knowledgeChecks, 0),
      facilitatorRoleplays: inventory.reduce((a,b) => a + b.roleplays, 0),
      decisionLabCases: COURSE_SCENARIOS.length,
      crosswalkMapped: crosswalk.filter(t => t.mapped).length,
      crosswalkTotal: crosswalk.length,
      competencyCount: competencyAudit.length,
      assessedQuestionLinkCount: competencyAudit.reduce((sum, c) => sum + c.questionLinks.filter(q => q.found).length, 0),
      competenciesWithMultipleQuizLinks: competencyAudit.filter(c => c.status === "linked").length,
      competenciesNeedingQuestionReview: coverageGaps.length,
      practiceQuestionsWithoutCompetencyLink: unlinkedQuestionIds.length,
    },
  };
}
