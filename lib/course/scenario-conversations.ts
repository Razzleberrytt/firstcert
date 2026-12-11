// Original private training examples: language to adapt to workplace policy.
export type ScenarioConversation = { say: string; handoff: string; reflection: string };

export const SCENARIO_CONVERSATIONS: Readonly<Record<string, ScenarioConversation>> = {
  "arrival-after-drinking": {
    say: "I can bring you something nonalcoholic while I check with my manager about the next round.",
    handoff: "The guest swayed while taking off their jacket and ordered a double immediately. I paused that order.",
    reflection: "What did you actually observe, and what would you avoid assuming about earlier drinking?",
  },
  "digital-id": {
    say: "I understand that's frustrating. I need identification we can accept under our policy before I can serve alcohol.",
    handoff: "The guest has a photo of an ID, not a document I have verified. Please confirm the policy before any sale.",
    reflection: "How could you explain the same boundary without accusing the guest of dishonesty?",
  },
  "third-party-service": {
    say: "Before I bring alcohol for the group, I need to resolve the age-verification concern with my manager.",
    handoff: "One adult is ordering for the group and I have not established the other person's eligibility. Please help coordinate service.",
    reflection: "Which facts about individual guests still need checking before an order is delivered?",
  },
  "unusual-behavior": {
    say: "Can I get you some water or other assistance while I check in with my manager?",
    handoff: "I noticed a change in coordination. I don't know its cause; please help assess the situation without assumptions.",
    reflection: "How can you describe the behavior without making a medical diagnosis?",
  },
  "cocktail-strength": {
    say: "The number of drinks alone doesn't settle whether another is appropriate. I can offer a nonalcoholic option.",
    handoff: "The guest is relying on the number of drinks, but the pours and observed behavior matter. Let's review the situation.",
    reflection: "What information is missing if you know only the number of glasses served?",
  },
  "refusal-conflict": {
    say: "I can't serve another alcoholic drink right now. My manager can speak with you, and I can offer a nonalcoholic option.",
    handoff: "I've refused further alcohol and the guest is challenging the decision. Please support the refusal and assess safety.",
    reflection: "Which words would you remove if your response sounded argumentative or humiliating?",
  },
  "shift-handoff": {
    say: "My coworker will take care of the table from here. I'll let them know what we've already discussed.",
    handoff: "Before you take this table, please know that further alcohol was refused. I'll share the specific observations and manager decision privately.",
    reflection: "What would the incoming server need to know to avoid accidentally reversing the refusal?",
  },
  "overdose": {
    say: "You, please call 911 now and follow the dispatcher's instructions. I'll alert the manager and stay nearby.",
    handoff: "The guest is unresponsive and breathing abnormally. Emergency assistance is needed now; do not delay for the bill.",
    reflection: "Which ordinary service tasks must be set aside during this emergency?",
  },
  "permit-myth": {
    say: "Training completion and a state-issued permit are separate. Let's verify your actual status before assigning those duties.",
    handoff: "The employee reports completing training, but we haven't verified their state permit status.",
    reflection: "What record would establish the distinction between training and permit issuance?",
  },
  "drink-pressure": {
    say: "Would you prefer a nonalcoholic drink? There's no need to finish that round.",
    handoff: "The group is pressing the guest to drink rapidly, and their speech has slowed. Please help with early intervention.",
    reflection: "How can you offer the reluctant guest a choice without drawing unnecessary attention?",
  },
  "safe-transport": {
    say: "I can't serve another shot. Would you like help arranging a sober ride?",
    handoff: "The guest has poor balance, requested another shot and said they intend to drive. I refused alcohol and need help with safe departure.",
    reflection: "How would you escalate an immediate danger without physically confronting the guest?",
  },
  "reporting-distinction": {
    say: "The record shows an attempted transmission. We don't yet have confirmation of state acceptance or permit issuance.",
    handoff: "Please keep the status unconfirmed until we have distinct, reliable evidence for the next stage.",
    reflection: "What evidence would justify changing each status label?",
  },
};
