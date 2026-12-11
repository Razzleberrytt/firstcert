// Supplemental, noncredit recall aids distilled from the existing draft lessons.
export type LessonRecall = { steps: readonly [string, string, string]; avoid: string; question: string; answer: string };
export const LESSON_RECALL: Readonly<Record<string, LessonRecall>> = {
  responsibility: {
    steps: ["Verify the employee's actual authorization with management.", "Know the venue's alcohol-service policy and escalation contacts.", "Keep training completion, record transmission, and permit issuance separate."],
    avoid: "Treating a course result or a sent record as a state permit.",
    question: "A new hire shows a course completion record. What additional fact must you verify?",
    answer: "Verify actual permit status and the duties the employee may perform under applicable rules and workplace policy.",
  },
  bac: {
    steps: ["Notice the strength, size and pace of orders.", "Watch for changes in attention, coordination and judgment.", "Pause unsafe service and coordinate with management."],
    avoid: "Using food, coffee or a drink-count formula as proof of sobriety.",
    question: "Why might a guest become more impaired after their final drink?",
    answer: "Alcohol that has not yet been absorbed can continue entering the bloodstream.",
  },
  impairment: {
    steps: ["Describe the specific behavior you observed.", "Avoid diagnosing a disability or substance use.", "Call 911 promptly for severe warning signs and follow dispatcher instructions."],
    avoid: "Waiting for an unresponsive guest to sleep it off.",
    question: "A guest is hard to wake and breathing abnormally. What takes priority?",
    answer: "Emergency assistance. Call 911 immediately and follow dispatcher guidance; do not delay for routine service tasks.",
  },
  identification: {
    steps: ["Check identification according to applicable law and venue policy.", "Compare the document, person, dates and apparent validity.", "Escalate uncertainty and do not serve without required acceptable proof."],
    avoid: "Substituting a friend's assurance for required age verification.",
    question: "What if one person ordering for a group has valid identification?",
    answer: "Resolve age-verification concerns for each intended recipient; one person's identification does not establish another's age.",
  },
  monitoring: {
    steps: ["Observe behavior from the first contact.", "Communicate changes and orders discreetly to coworkers.", "Intervene early when additional alcohol may be unsafe."],
    avoid: "Assuming the first drink at your venue is the person's first drink that day.",
    question: "What must a coworker know when a table changes servers after a refusal?",
    answer: "The specific observations, prior refusal and management response, so the safety decision is not inadvertently reversed.",
  },
  refusal: {
    steps: ["State the service boundary calmly and briefly.", "Offer appropriate nonalcoholic alternatives and management support.", "Prioritize personal safety and escalate threats or imminent danger."],
    avoid: "Arguing about whether someone is drunk or physically confronting them.",
    question: "What can you offer if an impaired guest intends to drive?",
    answer: "Help arrange safe transportation, involve management and escalate imminent danger without making a sobriety guarantee.",
  },
  tennessee: {
    steps: ["Separate published requirements from unresolved interpretations.", "Verify applicable requirements with authoritative sources and management.", "Keep all FirstCert practice activity explicitly noncredit."],
    avoid: "Treating an internal timer, score or another provider's approval as authorization.",
    question: "How should conflicting official guidance be handled?",
    answer: "Keep the issue open, document the conflict and seek authoritative clarification before making a compliance claim.",
  },
  scenarios: {
    steps: ["Identify each age, impairment and immediate safety concern separately.", "Choose a safe response and communicate it to the team.", "Review the decision and record factual observations under workplace policy."],
    avoid: "Letting a group order, server change or payment override a safety concern.",
    question: "A group has both an unresolved ID concern and an unresponsive guest. What takes priority?",
    answer: "Call 911 for the emergency, involve management and maintain the alcohol-service safeguards for the other guests.",
  },
};
