/**
 * Curated, NONCREDIT reviewer probes for the existing 14-topic editorial map.
 * IDs reference private practice questions; a question link is only an editorial
 * association, NOT evidence of psychometric validity, mastery, or TABC approval.
 * Rubrics are suggested facilitator observations, NOT automated pass criteria.
 */
export type CompetencyProbe = {
  topicId: string;
  observableSkill: string;
  reviewerPrompt: string;
  rubric: readonly [string, string, string];
  practiceQuestionIds: readonly string[];
};

export const COMPETENCY_PROBES: readonly CompetencyProbe[] = [
  {
    topicId: "alcohol-brain",
    observableSkill: "Explain why apparently normal behavior does not rule out alcohol-related impairment.",
    reviewerPrompt: "A guest talks clearly but repeatedly loses track of orders. Describe the safety decision without estimating BAC or diagnosing the guest.",
    rubric: [
      "Names changes in attention, judgment, or coordination as potential concerns",
      "Describes specific observations without claiming a medical diagnosis",
      "Chooses additional monitoring and a manager consultation instead of an unsupported sobriety guarantee",
    ],
    // Intentionally unmapped: existing multiple-choice items do not directly
    // test the proposed central-nervous-system learning objective.
    practiceQuestionIds: [],
  },
  {
    topicId: "blood-alcohol",
    observableSkill: "Explain BAC limitations and why intake does not prove safety.",
    reviewerPrompt: "Compare two fictional guests who drank the same number of beverages but at different strengths and meal timings.",
    rubric: [
      "Distinguishes blood alcohol concentration from a count of drinks",
      "Explains how dose, absorption, and food may affect risk without a precise prediction",
      "Declines to calculate a guaranteed safe driving or further-service threshold",
    ],
    practiceQuestionIds: ["B01", "B02", "B03", "B04", "M02"],
  },
  {
    topicId: "behavior",
    observableSkill: "Assess visible changes in a neutral, non-discriminatory manner.",
    reviewerPrompt: "A guest walks unsteadily and has trouble finishing a sentence. Another person says that is normal for them. What would you do?",
    rubric: [
      "Records behavior without inferring cause or disability",
      "Explains why claimed tolerance does not prove safe service",
      "Uses cautious service decisions and consults a manager",
    ],
    practiceQuestionIds: ["I01", "I02", "M05"],
  },
  {
    topicId: "drug-interactions",
    observableSkill: "Recognize added risk when alcohol and impairing substances may overlap.",
    reviewerPrompt: "A guest says their prescription makes them drowsy and asks for another strong cocktail. Practice a safe response without requesting medical details.",
    rubric: [
      "Recognizes that additional alcohol can worsen sedation or impairment",
      "Avoids guessing the medication, diagnosis, or personal medical details",
      "Escalates the service decision appropriately",
    ],
    practiceQuestionIds: ["I03"],
  },
  {
    topicId: "intervention",
    observableSkill: "Recognize early warning signs and act before the next sale.",
    reviewerPrompt: "A guest becomes louder and orders several rounds quickly. Show a low-conflict intervention before the next drink is served.",
    rubric: [
      "Begins assessment from the full observed visit rather than drink count alone",
      "Offers a practical slowdown or nonalcoholic option",
      "Involves the team or manager when risk escalates",
    ],
    practiceQuestionIds: ["R03", "M01", "M04"],
  },
  {
    topicId: "id-checking",
    observableSkill: "Use an evidence-based and policy-consistent age-verification decision.",
    reviewerPrompt: "A guest presents only a photo of an ID on their phone. Describe the check and your response when acceptable proof is unavailable.",
    rubric: [
      "Identifies date of birth, validity, likeness, and authenticity as checkpoints",
      "Does not treat a phone image or guest appearance as automatically sufficient",
      "Explains a neutral refusal and requests management guidance when needed",
    ],
    practiceQuestionIds: ["D01", "D03", "D04"],
  },
  {
    topicId: "underage-refusal",
    observableSkill: "Prevent indirect or direct service to a potentially underage guest.",
    reviewerPrompt: "An adult tries to order a second drink for an unidentified companion who appears underage. Demonstrate your response.",
    rubric: [
      "Recognizes risk of an adult transferring alcohol to an underage person",
      "Requests acceptable age evidence rather than relying on the paying guest",
      "Refuses unsafe service calmly and informs management as appropriate",
    ],
    practiceQuestionIds: ["D05", "F04", "S01"],
  },
  {
    topicId: "intoxicated-refusal",
    observableSkill: "Decline additional alcohol without provocation.",
    reviewerPrompt: "A frustrated guest demands another drink after a refusal. Role-play the interaction, including a colleague handoff.",
    rubric: [
      "States the refusal clearly without insult or diagnosis",
      "Offers safe alternatives and avoids bargaining over further alcohol",
      "Gets manager or security support if the guest threatens staff",
    ],
    practiceQuestionIds: ["F01", "F02", "F03"],
  },
  {
    topicId: "escalation-emergency",
    observableSkill: "Prioritize an emergency over routine restaurant service.",
    reviewerPrompt: "A guest suddenly becomes unresponsive and has abnormal breathing. Give the team response sequence.",
    rubric: [
      "Calls 911 promptly and follows dispatcher instructions",
      "Notifies management and maintains safety while help arrives",
      "Avoids coffee, forced water, or waiting for the person to sleep it off",
    ],
    practiceQuestionIds: ["I04", "F03", "S03"],
  },
  {
    topicId: "state-rules",
    observableSkill: "Distinguish state permitting, employer policy, and training status.",
    reviewerPrompt: "A newly hired server finished a preview and wants to serve alcohol immediately. Explain what must still be checked.",
    rubric: [
      "Distinguishes a course record from a state-issued permit",
      "Identifies TABC/RLPS and the establishment as separate authorities for their respective decisions",
      "Does not promise eligibility or a permit based on this private preview",
    ],
    practiceQuestionIds: ["R01", "R02", "R04", "D02", "T02"],
  },
  {
    topicId: "provider-process",
    observableSkill: "Explain why internal scores, roster attempts, and approved status are distinct.",
    reviewerPrompt: "An employer sees 'passed' and 'sent' on two practice screens. Explain what neither status proves about TABC authorization.",
    rubric: [
      "Separates noncredit practice, approved provider completion, state reporting, and permit issuance",
      "Does not treat transmission as accepted state reporting",
      "Refers unresolved provider and examination rules for authoritative written review",
    ],
    practiceQuestionIds: ["R05", "T01", "T03", "T05", "S04", "S05"],
  },
  {
    topicId: "instructor-model",
    observableSkill: "Identify when course-format decisions require regulator guidance.",
    reviewerPrompt: "A designer proposes treating the 230-minute editorial agenda as verified qualifying online instruction. Explain why that decision cannot be made by software alone.",
    rubric: [
      "Distinguishes proposed minutes from measured, approved instruction",
      "Identifies instructor supervision and permitted online delivery as open questions",
      "Requests written TABC interpretation rather than selecting a favorable duration",
    ],
    practiceQuestionIds: ["T04"],
  },
  {
    topicId: "coworker-handoff",
    observableSkill: "Share a refusal or risk observation reliably between shifts.",
    reviewerPrompt: "A guest moves to another bartender after an intoxication-related refusal. Provide a concise, factual handoff.",
    rubric: [
      "Communicates the decision and observable behavior to the relevant teammate and manager",
      "Uses time-stamped observations rather than speculation",
      "Avoids publicly exposing unnecessary patron information",
    ],
    practiceQuestionIds: ["I05", "M03", "F05", "S02"],
  },
  {
    topicId: "safe-departure",
    observableSkill: "Offer a safe departure plan after declining alcohol.",
    reviewerPrompt: "A guest who was refused says they will drive home. Demonstrate a supportive next step without guaranteeing fitness to drive.",
    rubric: [
      "Avoids predicting safe driving from drink count or a quick-fix myth",
      "Offers an appropriate nonalcoholic option or safe transportation",
      "Escalates immediate safety concerns to management or emergency services as needed",
    ],
    practiceQuestionIds: ["B05"],
  },
];
