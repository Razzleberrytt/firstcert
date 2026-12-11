import type { CourseScenario, ScenarioDecision } from "./decision-lab";

type Branch = { consequence: string; decision: ScenarioDecision };
type BranchSet = readonly [Branch, Branch, Branch];
function branch(consequence: string, prompt: string, correctIndex: 0 | 1 | 2,
  a: [string, string], b: [string, string], c: [string, string]): Branch {
  return { consequence, decision: { prompt, correctIndex, choices: [
    { label: a[0], feedback: a[1] }, { label: b[0], feedback: b[1] },
    { label: c[0], feedback: c[1] },
  ] } };
}

// Fictional possible consequences, not predictions of an actual guest's behavior.
export const SCENARIO_BRANCHES: Readonly<Record<string, BranchSet | undefined>> = {
  "arrival-after-drinking": [
    branch("The double is delivered. Before finishing it, the guest stumbles and asks for another.",
      "What is the safest recovery from the earlier service decision?", 1,
      ["Wait until the guest finishes the double.", "Do not delay intervention when additional service may be unsafe."],
      ["Stop further alcohol service, alert management and report the actual earlier sale.", "Prompt intervention and an accurate handoff address the risk."],
      ["Remove the double from the transaction history.", "Do not hide a sale or destroy factual records."]),
    branch("The order is paused and the manager arrives. The guest asks why everyone else can order.",
      "How should you explain the pause?", 2,
      ["Describe a diagnosis in front of the group.", "Avoid diagnosing or humiliating the guest."],
      ["Let the group vote on whether service is safe.", "Friends cannot establish fitness for further service."],
      ["State the service boundary calmly, offer alternatives and coordinate with the manager.", "A neutral boundary supports safety without public accusations."]),
    branch("The public accusation upsets the table. The guest raises their voice and demands a different server.",
      "How can the team recover without escalating the conflict?", 0,
      ["Step back, involve management, communicate the safety concern privately and avoid further arguments.", "De-escalation and an accurate handoff preserve safety."],
      ["Argue until the guest admits being impaired.", "A confession is not required for a safety decision."],
      ["Give another server the order without context.", "This may undermine the refusal."]),
  ],
  "digital-id": [
    branch("The manager confirms the photo does not satisfy this venue's applicable ID policy. The guest offers to order food instead.",
      "What response is appropriate?", 1,
      ["Refuse all service automatically.", "The unresolved alcohol-sale concern does not by itself require refusing food."],
      ["Offer food and nonalcoholic options; keep the alcohol boundary.", "Maintain the age-verification safeguard without unnecessary conflict."],
      ["Accept the photo because food is also ordered.", "A food order does not establish acceptable identification."]),
    branch("After the photo is accepted, a coworker points out that the document was not checked under the venue's policy.",
      "What should happen before any further alcohol is delivered?", 0,
      ["Pause delivery and consult management to resolve the required age verification.", "Correct the process rather than relying on an unverified image."],
      ["Ask the coworker to ignore the discrepancy.", "Ignoring uncertainty undermines the verification process."],
      ["Deliver the alcohol because the order was entered.", "An entered order does not override service safeguards."]),
    branch("The friend assures you the guest is old enough, but the guest still has no acceptable identification.",
      "How should you respond to the friend's assurance?", 2,
      ["Let the friend order the drink for the guest.", "A third-party order cannot resolve the missing proof."],
      ["Ask the friend to sign a private waiver.", "A waiver is not a substitute for required age verification."],
      ["Explain the required identification policy and offer a nonalcoholic alternative.", "Be respectful while maintaining the boundary."]),
  ],
  "shift-handoff": [
    branch("The vague warning leaves the new bartender unsure which behavior prompted the refusal.",
      "What information should you supply now?", 2,
      ["Repeat the negative label more loudly.", "A label is not useful evidence."],
      ["Ask the bartender to guess from the guest's appearance.", "Appearance alone is not a reliable service assessment."],
      ["Give the specific observed behavior, refusal and management involvement privately.", "A factual handoff supports a consistent response."]),
    branch("The bartender understands the refusal. The guest moves to another section and asks a third employee for alcohol.",
      "What additional coordination is needed?", 0,
      ["Notify the next team and manager of the existing safety concern.", "A refusal must not be lost when the guest changes sections."],
      ["Assume the new section has already been informed.", "Confirm the handoff rather than assuming it occurred."],
      ["Cancel the refusal because the guest moved.", "Moving sections does not erase prior observations."]),
    branch("Without a handoff, the bartender begins preparing a strong drink for the same guest.",
      "What should you do before the drink reaches the guest?", 1,
      ["Wait for the bartender to notice the problem independently.", "A known safety concern warrants timely communication."],
      ["Discreetly interrupt delivery and share the earlier refusal and observations with the bartender and manager.", "Recover the missed handoff before further unsafe service."],
      ["Criticize the bartender publicly.", "Focus on preventing unsafe service, not assigning blame in front of guests."]),
  ],
};

export function resolveScenarioBranch(scenario: CourseScenario, firstSelection: number | undefined) {
  const branches = SCENARIO_BRANCHES[scenario.id];
  if (!branches || firstSelection === undefined) return { scenario, consequence: null };
  if (!Number.isInteger(firstSelection) || firstSelection < 0 || firstSelection >= branches.length) {
    throw new RangeError("Invalid first scenario selection");
  }
  const selected = branches[firstSelection];
  const resolved: CourseScenario = {
    ...scenario, decisions: [scenario.decisions[0], selected.decision],
  };
  return { scenario: resolved, consequence: selected.consequence };
}
