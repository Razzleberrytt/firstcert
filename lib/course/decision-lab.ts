// Original, non-credit applied decision exercises for FirstCert's internal studio.
// Scenario feedback is visible to reviewers; none of this is a proctored state exam.
export type DecisionChoice = { label: string; feedback: string };
export type ScenarioDecision = {
  prompt: string;
  choices: readonly [DecisionChoice, DecisionChoice, DecisionChoice];
  correctIndex: 0 | 1 | 2;
};
export type CourseScenario = {
  id: string;
  title: string;
  lessonId: string;
  setup: string;
  decisions: readonly [ScenarioDecision, ScenarioDecision];
  takeaway: string;
  sources: readonly string[];
};

export const COURSE_SCENARIOS: readonly CourseScenario[] = [
  {
    "id": "arrival-after-drinking",
    "title": "The customer who already drank elsewhere",
    "lessonId": "monitoring",
    "setup": "A four-person party arrives from another bar. One guest speaks loudly, sways when removing a jacket, and immediately orders a double.",
    "decisions": [
      {
        "prompt": "The guest insists this is the first drink at your restaurant. What do you do first?",
        "choices": [
          {
            "label": "Serve the double because your venue has no earlier sales on record.",
            "feedback": "Outside consumption and visible signs still matter; order history alone is insufficient."
          },
          {
            "label": "Observe the guest, pause the alcohol order, and involve the manager using specific facts.",
            "feedback": "A neutral observation, pause and manager escalation protects the guest without diagnosing."
          },
          {
            "label": "Tell the whole table they are obviously drunk in front of other diners.",
            "feedback": "Public accusations can escalate conflict and are not necessary for safe intervention."
          }
        ],
        "correctIndex": 1
      },
      {
        "prompt": "The guest walks more unsteadily while waiting. What should the team do?",
        "choices": [
          {
            "label": "Coordinate a no-further-alcohol decision, offer nonalcoholic options, and plan a safe departure.",
            "feedback": "Coordinate the response and transportation assistance based on observed danger."
          },
          {
            "label": "Quietly transfer the order to a server who did not see the guest arrive.",
            "feedback": "Changing servers should never reset a safety decision."
          },
          {
            "label": "Calculate an estimated BAC from the restaurant's order list.",
            "feedback": "A simplified BAC estimate cannot certify fitness for service or travel."
          }
        ],
        "correctIndex": 0
      }
    ],
    "takeaway": "Base service decisions on observable conduct and complete context, not just the venue's drink count.",
    "sources": [
      "https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much"
    ]
  },
  {
    "id": "digital-id",
    "title": "A convincing photo of an ID",
    "lessonId": "identification",
    "setup": "A guest says their wallet was stolen but shows a clear picture of a driver's license on a phone. Their friend offers to confirm their age.",
    "decisions": [
      {
        "prompt": "How should you verify age?",
        "choices": [
          {
            "label": "Ask for identification acceptable under law and house policy; consult a manager if unsure.",
            "feedback": "A photo or witness statement is not automatically legally acceptable proof."
          },
          {
            "label": "Accept any clear photograph of identification.",
            "feedback": "A picture lacks many authenticity checks and may not be acceptable."
          },
          {
            "label": "Use the friend's confidence as the deciding factor.",
            "feedback": "Friends cannot replace age-verification procedures."
          }
        ],
        "correctIndex": 0
      },
      {
        "prompt": "The guest becomes irritated but not threatening. What should you say?",
        "choices": [
          {
            "label": "Tell them they are probably lying and should leave.",
            "feedback": "Accusing the guest without basis increases confrontation."
          },
          {
            "label": "Serve one drink as a compromise.",
            "feedback": "There is no safe 'one drink' exception to a needed age check."
          },
          {
            "label": "Calmly explain the ID requirement and offer a nonalcoholic option.",
            "feedback": "Clear policy-based language protects both safety and dignity."
          }
        ],
        "correctIndex": 2
      }
    ],
    "takeaway": "Use a consistent document-validation policy and refuse without acceptable proof of age.",
    "sources": [
      "https://www.tn.gov/abc/permitting/server.html"
    ]
  },
  {
    "id": "third-party-service",
    "title": "The adult who orders for everyone",
    "lessonId": "identification",
    "setup": "One patron shows acceptable ID and buys a pitcher for a group that includes a companion whose age has not been verified.",
    "decisions": [
      {
        "prompt": "What does the paying patron's ID prove?",
        "choices": [
          {
            "label": "That every member of the party is old enough.",
            "feedback": "Other recipients still require appropriate safeguards."
          },
          {
            "label": "Only that the payer's age has been checked, not that everyone may receive alcohol.",
            "feedback": "A single ID does not establish the ages of other people."
          },
          {
            "label": "That service is automatically legal if drinks are bought together.",
            "feedback": "Payment arrangement does not override restrictions on underage provision."
          }
        ],
        "correctIndex": 1
      },
      {
        "prompt": "You observe the drink being passed to the unverified companion. Your response?",
        "choices": [
          {
            "label": "Continue service because the group shares responsibility.",
            "feedback": "Visible sharing to someone who may not legally receive alcohol must be addressed."
          },
          {
            "label": "Confiscate everyone's phones and identification.",
            "feedback": "Taking personal property is not a normal or appropriate service response."
          },
          {
            "label": "Stop the unsafe service, notify the manager, and follow the venue's lawful policy.",
            "feedback": "Prompt, coordinated action is safer and better documented."
          }
        ],
        "correctIndex": 2
      }
    ],
    "takeaway": "A legal purchaser is not a substitute for verifying the intended recipient.",
    "sources": [
      "https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html"
    ]
  },
  {
    "id": "unusual-behavior",
    "title": "Impairment or a medical condition?",
    "lessonId": "impairment",
    "setup": "A guest has an atypical gait and slightly slurred speech. A companion says the guest has a long-standing condition. The guest has had no alcohol here.",
    "decisions": [
      {
        "prompt": "What is the most defensible initial approach?",
        "choices": [
          {
            "label": "Assume intoxication and announce it to the dining room.",
            "feedback": "An assumption can be discriminatory and factually wrong."
          },
          {
            "label": "Require the guest to disclose a medical diagnosis.",
            "feedback": "The server need not demand medical details to decide on service."
          },
          {
            "label": "Focus on objective observations, treat the guest respectfully, and ask a manager to help assess safety.",
            "feedback": "Observable conduct plus respectful escalation avoids unsupported conclusions."
          }
        ],
        "correctIndex": 2
      },
      {
        "prompt": "The guest requests alcohol and the manager is unsure how to proceed. What should you do?",
        "choices": [
          {
            "label": "Apply consistent legal and house policy, and decline the sale if safety or eligibility cannot be established.",
            "feedback": "Policies should account for safety and accessibility without stereotyping."
          },
          {
            "label": "Guarantee service to avoid any risk of discrimination.",
            "feedback": "Uncertainty does not justify an unsafe sale."
          },
          {
            "label": "Ask the guest to demonstrate walking in front of the group.",
            "feedback": "Public tests humiliate guests and can be inappropriate."
          }
        ],
        "correctIndex": 0
      }
    ],
    "takeaway": "Safety decisions must be objective and nondiscriminatory; do not diagnose patrons.",
    "sources": [
      "https://www.niaaa.nih.gov/publications/alcohol-metabolism"
    ]
  },
  {
    "id": "cocktail-strength",
    "title": "The 'just two drinks' argument",
    "lessonId": "bac",
    "setup": "A patron has consumed two large, high-proof cocktails quickly. They claim this is safer than four beers because the drink count is lower.",
    "decisions": [
      {
        "prompt": "Which explanation is most accurate?",
        "choices": [
          {
            "label": "Every mixed drink equals one standard drink.",
            "feedback": "The amount of ethanol depends on pour size and alcohol strength; cocktails vary substantially."
          },
          {
            "label": "The restaurant can estimate exact BAC by counting glasses.",
            "feedback": "The information is insufficient for an exact BAC."
          },
          {
            "label": "Alcohol dose depends on drink size and strength, so the number of glasses can mislead.",
            "feedback": "Number of glasses is not a reliable measure of alcohol consumed."
          }
        ],
        "correctIndex": 2
      },
      {
        "prompt": "The patron eats a large meal and requests another round. What changes?",
        "choices": [
          {
            "label": "The food instantly removes all existing alcohol.",
            "feedback": "Eating does not immediately reverse impairment."
          },
          {
            "label": "Food may slow further absorption, but it does not remove alcohol already consumed; reassess observed impairment.",
            "feedback": "Assessment still depends on behavior, risk and policy."
          },
          {
            "label": "The restaurant must now serve another round.",
            "feedback": "A meal does not override responsible-service judgment."
          }
        ],
        "correctIndex": 1
      }
    ],
    "takeaway": "Understand alcohol strength, absorption and why neither food nor drink counts guarantee safety.",
    "sources": [
      "https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much"
    ]
  },
  {
    "id": "refusal-conflict",
    "title": "The guest who demands an exception",
    "lessonId": "refusal",
    "setup": "After a server declines another round because of unsafe behavior, the guest loudly insists the bartender promised to serve them.",
    "decisions": [
      {
        "prompt": "Which language is best?",
        "choices": [
          {
            "label": "'I can't serve another alcoholic drink right now. I can bring a nonalcoholic option or get my manager.'",
            "feedback": "A concise statement, alternatives, and escalation avoid unnecessary conflict."
          },
          {
            "label": "'You're clearly a drunk and should know better.'",
            "feedback": "Personal accusations raise the risk of confrontation."
          },
          {
            "label": "'I'll do it if you promise not to drive.'",
            "feedback": "A guest's promise does not remove the service risk."
          }
        ],
        "correctIndex": 0
      },
      {
        "prompt": "The guest threatens to strike the server. What is the next priority?",
        "choices": [
          {
            "label": "Keep debating the service decision face to face.",
            "feedback": "Debate is no longer the priority once threats arise."
          },
          {
            "label": "Physically block the guest's path to prove authority.",
            "feedback": "Servers should not attempt physical control of a threatening guest."
          },
          {
            "label": "Disengage, move to safety, notify security or management, and call emergency services if warranted.",
            "feedback": "Staff and guest safety comes first."
          }
        ],
        "correctIndex": 2
      }
    ],
    "takeaway": "A refusal should be firm and respectful; threats require immediate safety escalation.",
    "sources": [
      "https://www.tn.gov/abc/alcohol-awareness/server-training-program.html"
    ]
  },
  {
    "id": "shift-handoff",
    "title": "The shift-change handoff",
    "lessonId": "monitoring",
    "setup": "A server stopped alcohol service after observing stumbling and slurred speech. During a shift change, the same guest asks a new bartender for a strong drink.",
    "decisions": [
      {
        "prompt": "What message should be given to the incoming bartender?",
        "choices": [
          {
            "label": "'The person in the blue shirt is bad news.'",
            "feedback": "Stereotypes are not useful evidence."
          },
          {
            "label": "'Table six was refused another drink after stumbling; the manager is aware. Please do not restart service without reviewing it.'",
            "feedback": "Objective behavior, the decision and manager involvement make an effective handoff."
          },
          {
            "label": "No message, because the new bartender can make an independent guess.",
            "feedback": "Without communication, unsafe service may resume."
          }
        ],
        "correctIndex": 1
      },
      {
        "prompt": "The guest moves to another area of the restaurant. What now?",
        "choices": [
          {
            "label": "Communicate the existing safety concern to the next team and manager.",
            "feedback": "Consistent coordination matters across sections."
          },
          {
            "label": "Assume refusal applies only to the original table.",
            "feedback": "Moving tables does not erase observations."
          },
          {
            "label": "Delete the earlier observation to avoid a complaint.",
            "feedback": "Removing records undermines proper safety documentation."
          }
        ],
        "correctIndex": 0
      }
    ],
    "takeaway": "Handoff quality is part of safe-service quality.",
    "sources": [
      "https://www.tn.gov/abc/alcohol-awareness/server-training-program.html"
    ]
  },
  {
    "id": "overdose",
    "title": "Unresponsive guest at the table",
    "lessonId": "impairment",
    "setup": "A patron who was drinking is now difficult to awaken. Their breathing is slow and irregular. A friend suggests putting them to bed.",
    "decisions": [
      {
        "prompt": "What is the immediate action?",
        "choices": [
          {
            "label": "Call 911, alert management and follow dispatcher instructions.",
            "feedback": "Possible alcohol overdose is an emergency, and trained help is needed immediately."
          },
          {
            "label": "Let the guest sleep it off.",
            "feedback": "Waiting can be dangerous when breathing is abnormal."
          },
          {
            "label": "Bring strong coffee and ask the guest to stand.",
            "feedback": "Coffee and movement do not reverse overdose."
          }
        ],
        "correctIndex": 0
      },
      {
        "prompt": "While help is coming, a coworker offers to force the guest to drink water. What do you do?",
        "choices": [
          {
            "label": "Agree; water always restores consciousness.",
            "feedback": "Forcing fluids creates choking/aspiration danger."
          },
          {
            "label": "Keep the person supervised, follow dispatcher guidance, and do not force liquids into an unresponsive person.",
            "feedback": "Dispatcher-directed care and observation are appropriate."
          },
          {
            "label": "Leave to finish service and ask customers to watch.",
            "feedback": "An unresponsive person must not be abandoned."
          }
        ],
        "correctIndex": 1
      }
    ],
    "takeaway": "Treat unconsciousness or abnormal breathing as an emergency; call 911.",
    "sources": [
      "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose"
    ]
  },
  {
    "id": "permit-myth",
    "title": "Training completion versus permit issuance",
    "lessonId": "tennessee",
    "setup": "A new hire completes the private FirstCert preview and tells the scheduling manager they have a Tennessee server permit because a practice screen showed 80%.",
    "decisions": [
      {
        "prompt": "Which statement corrects the misunderstanding?",
        "choices": [
          {
            "label": "A practice score is equivalent to a TABC permit.",
            "feedback": "Only TABC can issue a permit, and this prototype has no credit."
          },
          {
            "label": "An internal course preview cannot confer approved training or a permit; verify approved training and TABC permit status separately.",
            "feedback": "Course preview, approved completion and state permit are distinct."
          },
          {
            "label": "Any printed completion page can be submitted as an official state permit.",
            "feedback": "Printing a screen does not change its legal status."
          }
        ],
        "correctIndex": 1
      },
      {
        "prompt": "The manager wants an accurate status label in the scheduling system. Which is best?",
        "choices": [
          {
            "label": "'Private learning preview reviewed; official status unverified.'",
            "feedback": "A precise internal label prevents mistaken scheduling decisions."
          },
          {
            "label": "'State permit approved automatically.'",
            "feedback": "The practice screen was generated locally and does not establish any state permit issuance."
          },
          {
            "label": "'TABC roster accepted' when only a local practice grade exists.",
            "feedback": "No official roster submission or acceptance occurred."
          }
        ],
        "correctIndex": 0
      }
    ],
    "takeaway": "Never treat preview scores, approved training, provider transmission and state issuance as interchangeable.",
    "sources": [
      "https://www.tn.gov/abc/permitting/server.html"
    ]
  },
  {
    "id": "drink-pressure",
    "title": "A group pressures someone to drink",
    "lessonId": "monitoring",
    "setup": "At a birthday dinner, several friends urge a reluctant guest to finish multiple alcoholic drinks rapidly. The guest's speech becomes slow.",
    "decisions": [
      {
        "prompt": "What can staff do proactively?",
        "choices": [
          {
            "label": "Offer nonalcoholic alternatives, observe behavior, and involve a manager discreetly.",
            "feedback": "A quiet, low-conflict intervention supports safety."
          },
          {
            "label": "Encourage the group to buy more rounds.",
            "feedback": "Encouraging rapid consumption raises risk."
          },
          {
            "label": "Tell the reluctant guest they must drink what was paid for.",
            "feedback": "Group pressure never creates a duty to drink."
          }
        ],
        "correctIndex": 0
      },
      {
        "prompt": "Someone insists the guest is 'fine' because they haven't fallen. How should this affect service?",
        "choices": [
          {
            "label": "Loss of consciousness is the only threshold that matters.",
            "feedback": "Waiting for collapse is unsafe."
          },
          {
            "label": "Rely on the friend's opinion alone.",
            "feedback": "Friends cannot certify fitness for another drink."
          },
          {
            "label": "Continue monitoring observable impairment and stop further alcohol service when unsafe, without waiting for a dramatic incident.",
            "feedback": "Early intervention reduces the chance of serious harm."
          }
        ],
        "correctIndex": 2
      }
    ],
    "takeaway": "Intervene on early warning signs rather than waiting for a crisis.",
    "sources": [
      "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose"
    ]
  },
  {
    "id": "safe-transport",
    "title": "A visibly impaired guest says they'll drive",
    "lessonId": "refusal",
    "setup": "A patron whose balance is poor asks for one final shot and says their car is just around the corner.",
    "decisions": [
      {
        "prompt": "What should happen with the requested shot?",
        "choices": [
          {
            "label": "Serve it as a final gesture.",
            "feedback": "Additional alcohol can worsen impairment."
          },
          {
            "label": "Decline further alcohol, involve management, and offer help arranging safe transportation.",
            "feedback": "Refusal and a safe-transport plan address the immediate risk."
          },
          {
            "label": "Calculate the exact safe-to-drive time from the receipt.",
            "feedback": "Receipt-based calculations cannot certify driving safety."
          }
        ],
        "correctIndex": 1
      },
      {
        "prompt": "The guest becomes agitated about transportation help. What response best fits your role?",
        "choices": [
          {
            "label": "Stay calm, keep safety first, alert management and summon emergency help if an imminent danger requires it.",
            "feedback": "Escalation should match immediate risk and workplace policy."
          },
          {
            "label": "Physically seize their keys in every situation.",
            "feedback": "Forcible taking of property is not an ordinary server duty."
          },
          {
            "label": "Make a promise that they cannot be involved in any accident.",
            "feedback": "A server cannot guarantee another person's behavior or safety."
          }
        ],
        "correctIndex": 0
      }
    ],
    "takeaway": "Decline further service, coordinate safety, and avoid unsupported driving-time claims.",
    "sources": [
      "https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much"
    ]
  },
  {
    "id": "reporting-distinction",
    "title": "Did the state really receive the roster?",
    "lessonId": "responsibility",
    "setup": "A future hypothetical approved provider dashboard shows 'results sent.' A trainee asks whether this means their TABC permit has already been issued.",
    "decisions": [
      {
        "prompt": "What can the provider truthfully infer from a send record?",
        "choices": [
          {
            "label": "Only that a transmission attempt was recorded unless a separate receipt or acceptance exists.",
            "feedback": "Transmission, state acceptance and permit issuance require distinct evidence."
          },
          {
            "label": "That TABC has definitely approved the permit.",
            "feedback": "Approval does not follow from a send log."
          },
          {
            "label": "That the learner never needs to apply through RLPS.",
            "feedback": "The state permit application is a separate process."
          }
        ],
        "correctIndex": 0
      },
      {
        "prompt": "A support agent wants a better status label. Which should be selected?",
        "choices": [
          {
            "label": "'Permit issued' based on a timestamp of a POST request.",
            "feedback": "A network attempt is not issuance."
          },
          {
            "label": "'Training record sent to state — acceptance unconfirmed' until a reliable receipt can be verified.",
            "feedback": "A precise status prevents a damaging misunderstanding."
          },
          {
            "label": "'Instant official state certification' as marketing copy.",
            "feedback": "Unverified claims of instant certification are inappropriate."
          }
        ],
        "correctIndex": 1
      }
    ],
    "takeaway": "Every status must say what happened, not what the operator hopes happened.",
    "sources": [
      "https://www.tn.gov/abc/permitting/server.html"
    ]
  }
];

export function gradeScenarioChoice(decision: ScenarioDecision, selected: number) {
  if (!Number.isInteger(selected) || selected < 0 || selected >= decision.choices.length) {
    throw new RangeError("Invalid scenario choice");
  }
  return {
    correct: selected === decision.correctIndex,
    explanation: decision.choices[selected].feedback,
    recommended: decision.choices[decision.correctIndex].label,
  };
}

export const SCENARIO_DECISION_COUNT = COURSE_SCENARIOS.reduce((total, s) => total + s.decisions.length, 0);

/** Local formative feedback only; never an official assessment record. */
export function summarizeScenario(scenario: CourseScenario, selections: readonly number[]) {
  if (selections.length !== scenario.decisions.length) {
    throw new RangeError("Complete all scenario decisions before reviewing");
  }
  const decisions = scenario.decisions.map((decision, index) => {
    const selected = selections[index];
    const outcome = gradeScenarioChoice(decision, selected);
    return { prompt: decision.prompt, selected: decision.choices[selected].label, ...outcome };
  });
  return { correct: decisions.filter(item => item.correct).length, total: decisions.length, decisions };
}
