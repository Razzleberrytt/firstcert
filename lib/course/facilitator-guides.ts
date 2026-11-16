// Original editorial practice workbook for private reviewer/instructor use.
// These activities are teaching aids and are NOT proof of real delivery time.
import { COURSE_LESSONS } from "./curriculum";

export type FacilitatorRoleplay = {
  title: string;
  roles: readonly [string, string];
  scene: string;
  opening: string;
  escalation: string;
  modelResponse: string;
  debriefQuestions: readonly [string, string];
};
export type FacilitatorMisconception = { claim: string; correction: string };
export type FacilitatorDemonstration = {
  title: string;
  setup: string;
  steps: readonly [string, string, string];
  debrief: string;
};
export type FacilitatorGuide = {
  lessonId: string;
  warmup: string;
  demonstration: FacilitatorDemonstration;
  roleplays: readonly [FacilitatorRoleplay, FacilitatorRoleplay];
  misconceptions: readonly [FacilitatorMisconception, FacilitatorMisconception, FacilitatorMisconception];
};

export const FACILITATOR_GUIDES: readonly FacilitatorGuide[] = [
  {
    "lessonId": "responsibility",
    "warmup": "Ask what happens after a server completes an educational course and before that person may lawfully perform alcohol-serving duties. Do not accept 'passed the quiz' as a full answer.",
    "demonstration": {
      "title": "Three-record desk sort",
      "setup": "Use three cards labeled Training, Provider submission, and State permit. Read these fictional status statements aloud, without any customer details.",
      "steps": [
        "Place 'learner received an approved course completion record' under Training and explain which entity controls it.",
        "Place 'provider attempted to transmit trainee information' under Provider submission; distinguish an attempted transmission from a verified state acknowledgment.",
        "Place 'state-issued permit appears in the licensing system' under State permit, and discuss why neither earlier milestone establishes this final status."
      ],
      "debrief": "Require the learner to state the source of truth for every status and to avoid promising an issuance timeline."
    },
    "roleplays": [
      {
        "title": "A new hire wants to start immediately",
        "roles": [
          "New hire",
          "Shift manager"
        ],
        "scene": "The new hire says a private practice screen displayed 'passed' and asks to be scheduled for permitted alcohol-serving work tonight.",
        "opening": "I finished the FirstCert questions, so I'm cleared to serve, right?",
        "escalation": "The schedule is about to be posted and permit status is still unverified.",
        "modelResponse": "Explain calmly that this private learning preview gives no official course credit or permit. Verify approved training and the state-issued permit through the appropriate formal process before scheduling regulated duties.",
        "debriefQuestions": [
          "What did the practice result prove, and what did it not prove?",
          "Which record should management check before assigning regulated duties?"
        ]
      },
      {
        "title": "Manager asks for a shortcut",
        "roles": [
          "Server",
          "Manager"
        ],
        "scene": "A busy manager wants a new employee to start working while the team is still sorting out actual permit requirements.",
        "opening": "We can fix the paperwork later—just take the orders.",
        "escalation": "The employee has expressed uncertainty about which duties their permit status legally allows.",
        "modelResponse": "Do not guess or bypass permit requirements. Ask the manager to verify the role, actual license conditions, and state permit status; arrange an appropriate alternative duty in the meantime.",
        "debriefQuestions": [
          "Which facts are missing before a safe assignment can be made?",
          "How can the employee disagree respectfully without falsely claiming legal expertise?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "Any online training completion screen is a Tennessee server permit.",
        "correction": "Training results and state-issued permits are separate records; this preview grants neither."
      },
      {
        "claim": "A transmitted roster proves TABC has accepted and issued permits.",
        "correction": "A provider transmission, a state acknowledgment, and a permit decision each require their own evidence."
      },
      {
        "claim": "A restaurant manager can waive all legal training or permit requirements.",
        "correction": "An employer may apply stricter rules, but cannot override applicable state requirements."
      }
    ]
  },
  {
    "lessonId": "bac",
    "warmup": "Ask whether two drinks always contain the same quantity of ethanol. Have the learner distinguish number of glasses from alcohol dose and from observed impairment.",
    "demonstration": {
      "title": "Glass-count is not ethanol-count",
      "setup": "Describe a fictional standard-sized low-alcohol beverage alongside a much larger, higher-proof cocktail. Do not assign a numerical BAC to either customer.",
      "steps": [
        "Have the learner identify volume, alcohol strength and drinking rate as different variables.",
        "Contrast drinking on an empty stomach with drinking during a meal; ask what food can and cannot do.",
        "Ask the learner to list why earlier consumption at another venue and continuing absorption make receipt-based BAC guesses unreliable."
      ],
      "debrief": "Emphasize that a server must never promise safety for driving or further service from a drink-count formula."
    },
    "roleplays": [
      {
        "title": "The food sobering myth",
        "roles": [
          "Guest",
          "Server"
        ],
        "scene": "A guest has consumed two strong cocktails rapidly and believes a meal means another round is automatically safe.",
        "opening": "I just ate, so the alcohol is canceled out. Bring another double.",
        "escalation": "The guest begins speaking more slowly, drops a menu on the floor and requests another drink.",
        "modelResponse": "Avoid estimating BAC or shaming the guest. Explain that a meal does not undo alcohol already consumed; pause further service, describe observations to the manager and offer nonalcoholic options.",
        "debriefQuestions": [
          "Which observed facts matter more than the guest's confidence?",
          "Why is the effect of food not a guarantee of fitness for another drink?"
        ]
      },
      {
        "title": "The traveler who had drinks before arrival",
        "roles": [
          "Arriving customer",
          "Bartender"
        ],
        "scene": "A guest arrives from an event, says they had several drinks, and requests another one immediately.",
        "opening": "You haven't served me anything yet, so I should be fine.",
        "escalation": "The guest sways while reaching for a bar stool and asks the bartender to serve immediately.",
        "modelResponse": "Assess the guest's present behavior and disclosed earlier drinking; do not treat zero drinks on this venue's receipt as a clean safety baseline. Consult management and decline or pause service when unsafe.",
        "debriefQuestions": [
          "Why is the current restaurant tab incomplete evidence of alcohol the guest may already have consumed?",
          "What specific observations could be documented without guessing a BAC?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "Two cocktails always equal two standard drinks.",
        "correction": "The amount of ethanol depends on the volume and proof of each pour, which can vary widely between cocktails."
      },
      {
        "claim": "Coffee, food or a cold shower removes alcohol from the bloodstream immediately.",
        "correction": "Those measures do not rapidly metabolize or eliminate alcohol already present."
      },
      {
        "claim": "Someone who speaks confidently cannot be impaired.",
        "correction": "Confidence and tolerance are not reliable substitutes for observation and cautious service decisions."
      }
    ]
  },
  {
    "lessonId": "impairment",
    "warmup": "Ask learners to separate what they can observe from what they cannot know about a guest's health, drugs or private history.",
    "demonstration": {
      "title": "Rewrite the incident note",
      "setup": "Start from this fictional biased note: 'Guest was obviously high and being impossible.' No real patron information is used.",
      "steps": [
        "Replace character judgments and diagnoses with specific behavior, such as dropping an item, repeated stumbling, or difficulty responding.",
        "State a time sequence: what staff observed, what they said, when a manager was contacted and which safety action followed.",
        "Identify when abnormal breathing or unresponsiveness requires immediate 911 escalation instead of ordinary documentation."
      ],
      "debrief": "Ask how the factual note would help a coworker make a safe decision without repeating stereotypes."
    },
    "roleplays": [
      {
        "title": "The condition that resembles intoxication",
        "roles": [
          "Guest and companion",
          "Server"
        ],
        "scene": "A guest has unusual walking patterns; a companion says it is related to a disability. The guest has not consumed alcohol at this venue.",
        "opening": "Please don't embarrass them; this is how they always walk.",
        "escalation": "The server is uncertain whether further service is appropriate.",
        "modelResponse": "Use objective observations and apply consistent, nondiscriminatory policy. Involve a manager rather than demanding a diagnosis or publicly accusing the guest. Never infer intoxication solely from a disability-related feature.",
        "debriefQuestions": [
          "What can the server lawfully and respectfully observe without diagnosing?",
          "How should staff handle uncertainty and preserve dignity?"
        ]
      },
      {
        "title": "A guest becomes hard to wake",
        "roles": [
          "Coworker",
          "Server"
        ],
        "scene": "A patron is difficult to awaken and has slow, irregular breathing. A coworker suggests leaving the guest to sleep.",
        "opening": "They're just tired; let's close out the table.",
        "escalation": "Breathing remains abnormal and the guest cannot be roused normally.",
        "modelResponse": "Immediately call 911, alert management, follow dispatcher instructions and keep the person supervised. Do not force fluids, provide coffee as treatment or presume they will recover by sleeping.",
        "debriefQuestions": [
          "Which sign changes this from a service issue into an emergency?",
          "What should staff not attempt while waiting for emergency responders?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "A single sign such as unusual gait proves someone is drunk.",
        "correction": "A sign may have many causes; use objective behavior, patterns and a respectful safety assessment."
      },
      {
        "claim": "Tolerance eliminates impairment and drug-interaction risks.",
        "correction": "Tolerance can reduce visible signs without restoring safe judgment or preventing harmful effects."
      },
      {
        "claim": "Slow, irregular breathing can be solved with coffee or sleep.",
        "correction": "Possible overdose or another emergency needs immediate emergency-service assistance."
      }
    ]
  },
  {
    "lessonId": "identification",
    "warmup": "Ask who must be legally eligible to receive alcohol: the person paying, the person holding the glass, or both as appropriate. Explain that proof for one person does not cover another.",
    "demonstration": {
      "title": "Fictional ID inspection practice",
      "setup": "Use only synthetic sample documents, never actual student or patron identity details. Include an expired card, a photo of a card, and a plausible physical card.",
      "steps": [
        "Compare the document photograph to the presenter and inspect birth date, expiration and obvious alteration indicators.",
        "Discuss whether the presented document is acceptable under the current law and employer policy; never invent an exception if unsure.",
        "Rehearse an objective refusal and management handoff when acceptable age evidence is missing."
      ],
      "debrief": "The learner should state what was checked and what still requires manager or official confirmation, without handling real personal data."
    },
    "roleplays": [
      {
        "title": "The clear photo of an ID",
        "roles": [
          "Guest",
          "Server"
        ],
        "scene": "A guest presents a high-resolution phone image of a license and insists a friend can confirm the guest's age.",
        "opening": "My real wallet was stolen. This picture is clearer than the plastic.",
        "escalation": "The guest asks the server to make a one-time exception even though the original document is unavailable.",
        "modelResponse": "Explain that a photograph and companion reassurance are not automatically acceptable identification. Apply the actual approved document policy and seek management guidance; offer nonalcoholic service if age cannot be verified.",
        "debriefQuestions": [
          "Why doesn't a high-quality image automatically establish an acceptable ID?",
          "How can staff decline without accusing the guest of fraud?"
        ]
      },
      {
        "title": "A drink passed to an unverified companion",
        "roles": [
          "Purchaser",
          "Server"
        ],
        "scene": "An adult with acceptable identification buys drinks, then passes one to a person whose age has not been established.",
        "opening": "Don't worry, I'm paying for all of us.",
        "escalation": "A separate recipient appears unwilling or unable to provide acceptable age evidence.",
        "modelResponse": "Stop the unsafe transfer and further service as appropriate; ask management to help apply the legal and workplace policy to every intended recipient. Document observed conduct, not assumptions.",
        "debriefQuestions": [
          "Which recipient's eligibility remains unresolved?",
          "What is a respectful way to interrupt third-party service?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "Someone else's legally valid ID proves every guest at a table is eligible.",
        "correction": "The individual receiving alcohol must satisfy the applicable age and identification requirements."
      },
      {
        "claim": "A friend can replace every required identification check.",
        "correction": "A companion's statement does not itself make an otherwise unacceptable document acceptable."
      },
      {
        "claim": "A customer who looks well over 21 can never need a document check.",
        "correction": "Consistent legal and workplace ID-checking requirements still apply, regardless of appearance."
      }
    ]
  },
  {
    "lessonId": "monitoring",
    "warmup": "Ask what information gets lost when a shift changes: outside drinking, behavior changes, refused orders and manager instructions.",
    "demonstration": {
      "title": "Build an objective safety handoff",
      "setup": "A fictional guest arrived unsteady, was refused another drink at 7:15, and moved from dining to the bar during a shift change.",
      "steps": [
        "Compose a message containing location, time, observed behavior, the refusal decision and manager involvement.",
        "Remove unverified labels such as 'alcoholic', 'troublemaker' or 'crazy' from the handoff.",
        "Repeat the handoff as if speaking to a new bartender, and verify they understand not to resume service without management review."
      ],
      "debrief": "A reliable handoff preserves factual safety decisions across employees without unnecessary personal speculation."
    },
    "roleplays": [
      {
        "title": "The very first order after a bar crawl",
        "roles": [
          "Arriving guest",
          "Server"
        ],
        "scene": "A group arrives from another venue. One guest speaks loudly, stumbles, and immediately orders a strong drink.",
        "opening": "It's my first one here, so just pour it.",
        "escalation": "The server must make a decision before there is any venue-specific order history.",
        "modelResponse": "Pause the order, state neutral observations to management and apply responsible-service policies based on the whole situation. Offer safer alternatives as appropriate; do not rely on 'first drink here' as proof of fitness for service.",
        "debriefQuestions": [
          "What observable behaviors and arrival details count as a useful baseline before service starts?",
          "Which facts would you share discretely with the manager?"
        ]
      },
      {
        "title": "Section change resets nothing",
        "roles": [
          "Incoming bartender",
          "Outgoing server"
        ],
        "scene": "A guest who has been refused service moves tables. The outgoing server is leaving before the incoming bartender arrives.",
        "opening": "Table seven moved to the bar. Are we starting them fresh?",
        "escalation": "No one else heard the initial refusal, and the arriving bartender is preparing a new round.",
        "modelResponse": "Communicate the observed signs, the precise refusal and who was informed, using a clear and discreet handoff. Confirm that the manager and next bartender know the existing safety concern.",
        "debriefQuestions": [
          "Why is a partial or gossip-based note unreliable?",
          "What would tell you the receiving team understood the decision?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "A zero-drink tab proves there has been no alcohol exposure.",
        "correction": "People may have consumed alcohol elsewhere before arrival or outside the venue's records."
      },
      {
        "claim": "If a guest moves sections, the original refusal no longer matters.",
        "correction": "Relevant safety observations and decisions must follow the guest through appropriate staff communication."
      },
      {
        "claim": "Only obvious collapse is an appropriate moment to intervene.",
        "correction": "Early observation, service pauses, alternatives and manager escalation can prevent more severe harm."
      }
    ]
  },
  {
    "lessonId": "refusal",
    "warmup": "Have learners compare 'I cannot serve more alcohol right now' to 'You're a drunk.' Identify which statement is an actionable service decision and which is a provocative personal label.",
    "demonstration": {
      "title": "Four-part refusal rehearsal",
      "setup": "Provide a fictional customer demanding another shot after visible unsafe behavior. No real customer is involved.",
      "steps": [
        "State the boundary briefly without negotiating, diagnosing or apologizing for a legally necessary refusal.",
        "Offer a specific safe alternative such as a nonalcoholic beverage or assistance from management.",
        "If tension rises, disengage to safety, involve appropriate staff and use emergency assistance when an immediate threat warrants it."
      ],
      "debrief": "Rehearse the wording until the speaker can refuse firmly without escalating the confrontation."
    },
    "roleplays": [
      {
        "title": "Pressure from a regular",
        "roles": [
          "Regular customer",
          "Server"
        ],
        "scene": "A familiar patron claims special treatment and asks staff to ignore an earlier refusal.",
        "opening": "I'm here every week. My usual bartender would never say no.",
        "escalation": "The customer raises their voice, points at the server and insists the bar must make an exception.",
        "modelResponse": "Repeat a brief, respectful no-further-alcohol decision, offer a nonalcoholic option and call the manager. Avoid debating the customer's character or making a one-drink compromise.",
        "debriefQuestions": [
          "How does familiarity affect—not replace—service rules?",
          "Which phrase de-escalates while preserving the safety decision?"
        ]
      },
      {
        "title": "Threats at the bar",
        "roles": [
          "Angry guest",
          "Server"
        ],
        "scene": "After an initial refusal, the customer threatens physical harm and moves toward staff.",
        "opening": "Serve me right now or you'll regret it when I come around the bar.",
        "escalation": "A credible physical threat is made as the guest steps toward the server and reaches across the bar.",
        "modelResponse": "Disengage, move to a safe location, alert security and management, and request emergency help if appropriate. Do not attempt to physically restrain or overpower the guest as a routine server response.",
        "debriefQuestions": [
          "At what point should the server stop discussing the decision and move to safety?",
          "What information does security or an emergency dispatcher need?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "One last drink is acceptable if the customer promises not to drive.",
        "correction": "A promise about future behavior does not make an otherwise unsafe alcohol sale appropriate or remove immediate risk."
      },
      {
        "claim": "Personal accusations are the strongest way to end a service dispute.",
        "correction": "Direct, neutral statements and a calm escalation route reduce confrontation."
      },
      {
        "claim": "Servers should physically restrain threatening guests as a normal intervention.",
        "correction": "Safety, disengagement and trained/emergency support take priority over personal physical control."
      }
    ]
  },
  {
    "lessonId": "tennessee",
    "warmup": "Show three fictional status lines: 'practice passed', 'provider reported successful trainee', and 'TABC permit issued'. Ask which are equivalent (none are).",
    "demonstration": {
      "title": "Trace a provider-to-permit timeline",
      "setup": "Use an entirely hypothetical trainee and training program. Highlight that this private preview is not a certified provider and cannot produce approved completion.",
      "steps": [
        "Identify where a state-approved provider would confirm actual approved instruction, examination and eligibility under its authorization.",
        "Identify the provider's separate reporting obligation and distinguish queued, transmitted and accepted states.",
        "Identify the applicant's separate TABC/RLPS permit process; mark unknown approval timing and the published instructional-time discrepancy as issues requiring written guidance."
      ],
      "debrief": "Do not treat a sent report or practice grade as proof of state acceptance or permit issuance."
    },
    "roleplays": [
      {
        "title": "A hiring manager asks for instant permits",
        "roles": [
          "FirstCert support agent",
          "Restaurant manager"
        ],
        "scene": "A hypothetical manager wants to schedule staff based solely on a completion screen and assumes the provider can issue official permits.",
        "opening": "Can you send something that lets them serve immediately?",
        "escalation": "No official state permit record or accepted provider reporting receipt is available.",
        "modelResponse": "Be precise about which documents and steps actually exist. Explain that the provider cannot itself issue a TABC permit and that this private preview is non-credit. Do not promise timelines or state approval without evidence.",
        "debriefQuestions": [
          "Which statuses can be independently verified right now?",
          "What promise must support explicitly refuse to make?"
        ]
      },
      {
        "title": "The duration question",
        "roles": [
          "Curriculum reviewer",
          "Instructor candidate"
        ],
        "scene": "Two printed rules appear to describe differing training durations; an instructor assumes FirstCert's proposed 230 minutes automatically satisfies both.",
        "opening": "We're at 230 minutes, so we're definitely approved, correct?",
        "escalation": "There is no written TABC clarification about accepted online duration and supervision.",
        "modelResponse": "Mark the duration and delivery model as unresolved. Request official written interpretation, adapt the syllabus to the approved minimum and delivery requirements, and do not present draft agenda minutes as delivered or accepted training time.",
        "debriefQuestions": [
          "Why can a neatly allocated agenda still be noncompliant?",
          "What written evidence would resolve the issue?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "The proposed 230-minute plan has already been accepted by TABC.",
        "correction": "The project has an unresolved published duration conflict and no verified approval of the online delivery model."
      },
      {
        "claim": "70% on this browser-visible practice check is a qualifying state examination.",
        "correction": "A demonstration threshold is not an approved assessment with verified identity, instructor controls or regulatory recordkeeping."
      },
      {
        "claim": "An electronic roster transmission automatically issues individual server permits.",
        "correction": "Provider reporting and state permit issuance are separate, independently verifiable steps."
      }
    ]
  },
  {
    "lessonId": "scenarios",
    "warmup": "Before responding, classify each problem as age, impairment, medical emergency, safety, staff coordination or regulatory status. Ask which action is time-critical.",
    "demonstration": {
      "title": "Prioritize a mixed-risk restaurant scene",
      "setup": "Three fictional guests: one has no acceptable ID, one is visibly unsteady, and one is suddenly difficult to wake and breathing abnormally.",
      "steps": [
        "Put the unresponsive person's emergency response first; identify immediate 911/dispatcher, management and staff supervision steps.",
        "For the remaining guests, separately evaluate age verification and observed impairment rather than treating the table as one eligible group.",
        "Write a two-sentence staff handoff describing what was observed and which decisions were made, without making a medical diagnosis."
      ],
      "debrief": "An integrated response must prioritize emergencies while maintaining separate, consistent decisions for all other guests."
    },
    "roleplays": [
      {
        "title": "Age and impairment at the same table",
        "roles": [
          "Group spokesperson",
          "Server"
        ],
        "scene": "An adult orders drinks for a group. A companion lacks acceptable ID and another has trouble standing. The group asks for exceptions.",
        "opening": "They're with me, and we're just here to celebrate. Don't make this a problem.",
        "escalation": "The adult attempts to pass a purchased drink to the unverified guest.",
        "modelResponse": "Use separate safety and age checks, stop any unsafe transfer, communicate the decision without shaming the group, and ask management to support a consistent approach.",
        "debriefQuestions": [
          "How do you avoid allowing one person's ID to validate the whole group?",
          "What observed facts should management hear first?"
        ]
      },
      {
        "title": "Crisis, handoff and records",
        "roles": [
          "Outgoing server",
          "Incoming manager"
        ],
        "scene": "A guest has abnormal breathing and appears unresponsive as the shift changes. Staff also need to ensure other guests are not served improperly.",
        "opening": "Can you take over? I've got three other tables to close.",
        "escalation": "The crisis is active and has not yet been reported to emergency services.",
        "modelResponse": "Prioritize emergency action immediately: call 911, follow dispatcher guidance and keep the guest supervised. Communicate objective facts and coordinate remaining staff coverage, rather than treating the crisis as a routine end-of-shift handoff.",
        "debriefQuestions": [
          "Which action cannot wait for shift-change logistics?",
          "What information must the incoming manager know without delay?"
        ]
      }
    ],
    "misconceptions": [
      {
        "claim": "One guest's valid ID resolves every concern in a group.",
        "correction": "Each intended recipient's eligibility and impairment concerns need their own assessment."
      },
      {
        "claim": "A service crisis can wait until the shift handoff or bill is finished.",
        "correction": "Potentially life-threatening signs require immediate emergency response, even when routine service tasks remain unfinished."
      },
      {
        "claim": "Finishing all draft activities proves a learner served the proposed 230 minutes.",
        "correction": "Editorial activities and browser review flags do not verify elapsed qualifying instruction or regulatory authorization."
      }
    ]
  }
];

export function checkFacilitatorCoverage() {
  return FACILITATOR_GUIDES.length === COURSE_LESSONS.length &&
    COURSE_LESSONS.every((lesson) =>
      FACILITATOR_GUIDES.filter((guide) => guide.lessonId === lesson.id).length === 1);
}
export const ROLEPLAY_COUNT = FACILITATOR_GUIDES.reduce((n, guide) => n + guide.roleplays.length, 0);
export const MISCONCEPTION_COUNT = FACILITATOR_GUIDES.reduce((n, guide) => n + guide.misconceptions.length, 0);
