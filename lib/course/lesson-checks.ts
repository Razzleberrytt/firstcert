/** Separate noncredit teaching checks, not reused from the 40Q practice bank. */
import { COURSE_LESSONS } from "./curriculum";

export type LessonCheckQuestion = {
  id: string;
  prompt: string;
  options: readonly [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
};
export type LessonCheck = {
  lessonId: string;
  questions: readonly [LessonCheckQuestion, LessonCheckQuestion, LessonCheckQuestion];
};
export const LESSON_CHECKS: readonly LessonCheck[] = [
  {
    "lessonId": "responsibility",
    "questions": [
      {
        "id": "responsibility-check-1",
        "prompt": "What does a private FirstCert reviewer score establish?",
        "options": [
          "An issued Tennessee permit",
          "A noncredit exercise result",
          "A roster accepted by TABC"
        ],
        "correctIndex": 1,
        "explanation": "An internal practice result confers neither approved-training credit nor a state permit."
      },
      {
        "id": "responsibility-check-2",
        "prompt": "If you cannot verify a venue's alcohol-license conditions, what should you do?",
        "options": [
          "Ask management to verify the license and written policy",
          "Copy the nearest restaurant's rules",
          "Let the customer determine the rules"
        ],
        "correctIndex": 0,
        "explanation": "Requirements depend on the actual establishment and role; do not guess."
      },
      {
        "id": "responsibility-check-3",
        "prompt": "Why must 'roster sent' and 'permit issued' be different statuses?",
        "options": [
          "They happen automatically together",
          "A payment receipt proves both",
          "A transmission attempt does not prove state acceptance or permit issuance"
        ],
        "correctIndex": 2,
        "explanation": "Provider sending, state acceptance, and state issuance are separate verified facts."
      }
    ]
  },
  {
    "lessonId": "bac",
    "questions": [
      {
        "id": "bac-check-1",
        "prompt": "Which fact makes a glass count an unreliable measure of alcohol dose?",
        "options": [
          "Glasses can contain drinks with different pour sizes and strengths",
          "Alcohol strength is identical in all drinks",
          "The ice color determines alcohol exposure"
        ],
        "correctIndex": 0,
        "explanation": "Actual alcohol dose depends on volume and concentration rather than glass count."
      },
      {
        "id": "bac-check-2",
        "prompt": "A guest eats after consuming two strong drinks. What happens?",
        "options": [
          "The meal eliminates ethanol from the bloodstream",
          "Food may slow absorption but cannot immediately reverse impairment",
          "The guest's BAC becomes zero"
        ],
        "correctIndex": 1,
        "explanation": "Food alters absorption but does not erase what has already been consumed."
      },
      {
        "id": "bac-check-3",
        "prompt": "Why might a guest become more impaired after they stop ordering alcohol?",
        "options": [
          "All alcohol exits the blood immediately",
          "Staff can tell precisely from the receipt",
          "Alcohol already consumed may still be absorbing"
        ],
        "correctIndex": 2,
        "explanation": "The concentration in blood may continue to rise as remaining alcohol is absorbed."
      }
    ]
  },
  {
    "lessonId": "impairment",
    "questions": [
      {
        "id": "impairment-check-1",
        "prompt": "How should a server record concerning behavior?",
        "options": [
          "Label the guest with a substance-use diagnosis",
          "Note objective actions and changes, time, and the response",
          "Guess which medication the guest takes"
        ],
        "correctIndex": 1,
        "explanation": "Objective records avoid unsupported diagnoses and support a clear team handoff."
      },
      {
        "id": "impairment-check-2",
        "prompt": "A person becomes difficult to wake and has irregular breathing. The first priority is:",
        "options": [
          "Call 911 and follow emergency instructions",
          "Offer coffee",
          "Wait until closing time"
        ],
        "correctIndex": 0,
        "explanation": "Unresponsiveness with abnormal breathing is a potentially life-threatening emergency."
      },
      {
        "id": "impairment-check-3",
        "prompt": "Why can high tolerance be misleading?",
        "options": [
          "It guarantees safe coordination",
          "It removes all dangerous interactions",
          "A person may appear less impaired without being safe"
        ],
        "correctIndex": 2,
        "explanation": "Tolerant behavior does not make further alcohol service automatically appropriate."
      }
    ]
  },
  {
    "lessonId": "identification",
    "questions": [
      {
        "id": "identification-check-1",
        "prompt": "What age must a customer generally reach to buy alcoholic beverages in Tennessee?",
        "options": [
          "18",
          "21",
          "16"
        ],
        "correctIndex": 1,
        "explanation": "The purchaser's minimum age is 21, distinct from general server permit eligibility."
      },
      {
        "id": "identification-check-2",
        "prompt": "Which set of details matters during ID inspection?",
        "options": [
          "Photo, date of birth, validity, and alteration signs",
          "Favorite drink and home county",
          "How old the guest looks from a distance"
        ],
        "correctIndex": 0,
        "explanation": "A thorough check examines the evidence and whether it belongs to the presenter."
      },
      {
        "id": "identification-check-3",
        "prompt": "What does a valid-paying patron's ID show about an unverified companion?",
        "options": [
          "It proves the companion is also 21",
          "It eliminates the need for any further checks",
          "Nothing about the companion's own age"
        ],
        "correctIndex": 2,
        "explanation": "Age safeguards apply to intended alcohol recipients, not just the person paying."
      }
    ]
  },
  {
    "lessonId": "monitoring",
    "questions": [
      {
        "id": "monitoring-check-1",
        "prompt": "When should responsible observation begin?",
        "options": [
          "Only after the third drink",
          "At arrival because prior drinking may have occurred elsewhere",
          "Only when the bill is paid"
        ],
        "correctIndex": 1,
        "explanation": "A guest's first order at your venue may follow substantial consumption elsewhere."
      },
      {
        "id": "monitoring-check-2",
        "prompt": "How should servers use a drink log?",
        "options": [
          "As a team communication aid, not a guarantee of sobriety",
          "As proof that one drink means safe service",
          "As a substitute for observing guest behavior"
        ],
        "correctIndex": 0,
        "explanation": "Logs help team coordination but cannot certify another person's impairment level."
      },
      {
        "id": "monitoring-check-3",
        "prompt": "A patron denied service moves sections. What is the correct handoff?",
        "options": [
          "Start service over without discussion",
          "Require the guest to decide whether to stop",
          "Discreetly inform the new team and manager of observed signs and refusal"
        ],
        "correctIndex": 2,
        "explanation": "Moving tables does not erase a valid safety concern."
      }
    ]
  },
  {
    "lessonId": "refusal",
    "questions": [
      {
        "id": "refusal-check-1",
        "prompt": "Which phrase best communicates a respectful refusal?",
        "options": [
          "You're a terrible customer",
          "I can't serve more alcohol right now; I can bring water or a manager",
          "I'll serve one more if you promise to drive carefully"
        ],
        "correctIndex": 1,
        "explanation": "Short, clear, nonconfrontational language reduces risk while holding the boundary."
      },
      {
        "id": "refusal-check-2",
        "prompt": "What changes if the customer threatens physical harm?",
        "options": [
          "Safety and appropriate support take priority",
          "Staff should personally restrain the customer",
          "The server must finish arguing before contacting security"
        ],
        "correctIndex": 0,
        "explanation": "Disengage and contact appropriate security or emergency services when warranted."
      },
      {
        "id": "refusal-check-3",
        "prompt": "After a refusal, coworkers should:",
        "options": [
          "Keep the reason secret from the next bartender",
          "Erase the observation from internal notes",
          "Communicate relevant objective facts and the decision"
        ],
        "correctIndex": 2,
        "explanation": "Coordination helps prevent accidental continuation of unsafe service."
      }
    ]
  },
  {
    "lessonId": "tennessee",
    "questions": [
      {
        "id": "tennessee-check-1",
        "prompt": "Which organization actually issues Tennessee server permits?",
        "options": [
          "The training website",
          "Tennessee Alcoholic Beverage Commission",
          "Any food establishment"
        ],
        "correctIndex": 1,
        "explanation": "A provider-approved course and TABC state permit are separate."
      },
      {
        "id": "tennessee-check-2",
        "prompt": "Why is the draft 230-minute allocation not proof of compliance?",
        "options": [
          "Published duration requirements conflict and online delivery still needs written clarification",
          "Any printed agenda is automatically sufficient",
          "The learner can count commuting time as instruction"
        ],
        "correctIndex": 0,
        "explanation": "The state rule discrepancy and approved delivery model must be resolved by TABC."
      },
      {
        "id": "tennessee-check-3",
        "prompt": "What does a qualifying-exam rule require that an internal quiz does not supply?",
        "options": [
          "A bigger screen",
          "An automatic state permit",
          "A regulator-accepted approved program with exam and attempt controls"
        ],
        "correctIndex": 2,
        "explanation": "Our browser-visible practice quiz is not an approved or supervised qualifying examination."
      }
    ]
  },
  {
    "lessonId": "scenarios",
    "questions": [
      {
        "id": "scenarios-check-1",
        "prompt": "One guest lacks acceptable ID and another is stumbling. What should the server do?",
        "options": [
          "Serve both because another person is paying",
          "Address each person's service eligibility and ask management for help",
          "Ignore both concerns if the party seems friendly"
        ],
        "correctIndex": 1,
        "explanation": "Separate age-verification and impairment decisions for the intended recipients."
      },
      {
        "id": "scenarios-check-2",
        "prompt": "What comes before discussing a refund for an unresponsive guest with abnormal breathing?",
        "options": [
          "Immediate emergency response—call 911",
          "Finishing the payment transaction",
          "An attempt to wake the guest with coffee"
        ],
        "correctIndex": 0,
        "explanation": "Medical emergencies outrank routine restaurant transactions."
      },
      {
        "id": "scenarios-check-3",
        "prompt": "You completed the private course preview. What is the correct next step for an official permit?",
        "options": [
          "Assume the screen itself grants permission",
          "Upload screenshots as an approved state roster",
          "Complete an actually approved training and apply through the proper TABC process"
        ],
        "correctIndex": 2,
        "explanation": "The private preview has no official credit or authority to issue a permit."
      }
    ]
  }
];

export const TOTAL_CHECK_QUESTIONS = LESSON_CHECKS.reduce((sum, check) => sum + check.questions.length, 0);
export const LESSON_CHECK_VERSION = "2026-11-15-v1";

export function gradeLessonCheck(lessonId: string, answers: Record<string, number | undefined>) {
  const found = LESSON_CHECKS.find((check) => check.lessonId === lessonId);
  if (!found || !COURSE_LESSONS.some((lesson) => lesson.id === lessonId)) {
    throw new Error("Unknown lesson check");
  }
  const complete = found.questions.every((question) =>
    Number.isInteger(answers[question.id]) &&
    (answers[question.id] as number) >= 0 &&
    (answers[question.id] as number) < question.options.length);
  const correct = found.questions.filter((question) =>
    answers[question.id] === question.correctIndex).length;
  return { complete, correct, total: found.questions.length,
    // Require each of these three formative teaching checks to be answered
    // correctly; unlimited self-correcting practice, NO regulatory credit.
    passed: complete && correct === found.questions.length };
}
