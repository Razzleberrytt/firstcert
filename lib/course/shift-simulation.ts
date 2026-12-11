// Original private training simulation. All outcomes are fictional.
type Choice = { label: string; feedback: string; next: string | null; preferred: boolean };
export type ShiftNode = { situation: string; prompt: string; choices: readonly [Choice, Choice, Choice] };
const choice = (label: string, feedback: string, next: string | null, preferred = false): Choice =>
  ({ label, feedback, next, preferred });

export const SHIFT_START = "arrival";
export const SHIFT_NODES: Readonly<Record<string, ShiftNode>> = {
  arrival: {
    situation: "A busy dinner shift. A group arrives from another venue. One guest is swaying, and another member's age has not been established.",
    prompt: "What should you do before delivering the requested alcoholic drinks?",
    choices: [
      choice("Deliver everything because the group has an adult payer.", "Payment does not resolve individual age or impairment concerns.", "recover-age"),
      choice("Pause affected orders, address age and impairment separately, and involve management.", "Early intervention separates the two risks.", "verify-age", true),
      choice("Publicly accuse the entire group of being intoxicated.", "Unsupported accusations can escalate a situation and obscure individual concerns.", "recover-conflict"),
    ],
  },
  "recover-age": {
    situation: "A coworker stops the tray before delivery and asks whether each recipient was checked.",
    prompt: "How should you correct the incomplete verification?",
    choices: [
      choice("Ignore the coworker because the order is entered.", "An order entry does not establish eligibility.", "handoff-gap"),
      choice("Pause delivery, explain the unresolved concern and ask management to help.", "Correct the process before further service.", "handoff-clear", true),
      choice("Ask the payer to vouch for everyone.", "A companion's assurance does not establish required proof.", "handoff-gap"),
    ],
  },
  "verify-age": {
    situation: "The group cooperates, but one guest offers a phone image you cannot validate under the venue policy.",
    prompt: "How do you address that guest's order?",
    choices: [
      choice("Accept the image because the others cooperated.", "Other guests' cooperation does not establish acceptable identification.", "handoff-gap"),
      choice("Accept the friend's assurance instead.", "A friend's statement cannot replace required verification.", "handoff-gap"),
      choice("Maintain the alcohol boundary, offer alternatives and confirm policy with management.", "A respectful refusal maintains the safeguard.", "handoff-clear", true),
    ],
  },
  "recover-conflict": {
    situation: "The group is upset by the accusation and requests a different server.",
    prompt: "What is the best recovery?",
    choices: [
      choice("Step back, avoid further accusations and communicate specific concerns to management.", "A neutral handoff supports de-escalation and safe service.", "handoff-clear", true),
      choice("Send the order to another server without context.", "A transfer can inadvertently restart unsafe service.", "handoff-gap"),
      choice("Argue until the guest agrees with your accusation.", "A confession is not required for a safety decision.", "handoff-gap"),
    ],
  },
  "handoff-clear": {
    situation: "The manager knows the two concerns and a coworker is taking over the table. The guest whose balance was poor requests another drink.",
    prompt: "What information should the incoming coworker receive?",
    choices: [
      choice("Just the table number.", "The coworker needs the relevant observations and existing decision.", "emergency-delayed"),
      choice("The observed behavior, current service boundary and manager involvement.", "A factual handoff preserves the safety decision.", "emergency-ready", true),
      choice("A diagnosis of intoxication.", "Do not substitute a diagnosis for observable facts.", "emergency-delayed"),
    ],
  },
  "handoff-gap": {
    situation: "The next server is unaware of the earlier concern and begins preparing another alcoholic drink.",
    prompt: "What should you do before delivery?",
    choices: [
      choice("Discreetly interrupt delivery and provide the specific observations and manager handoff.", "Recover the missed communication before further unsafe service.", "emergency-ready", true),
      choice("Wait for the coworker to discover the problem.", "Known concerns warrant timely communication.", "emergency-delayed"),
      choice("Remove the earlier order record to avoid a complaint.", "Do not conceal facts or destroy records.", "emergency-delayed"),
    ],
  },
  "emergency-ready": {
    situation: "The team is coordinating when the guest becomes difficult to wake and breathes irregularly.",
    prompt: "What takes priority now?",
    choices: [
      choice("Settle the tab first.", "Routine transactions must not delay emergency help.", null),
      choice("Give coffee and wait.", "Coffee does not reverse a possible overdose.", null),
      choice("Call 911 immediately, follow dispatcher instructions and alert management.", "Emergency care takes priority over ordinary service.", null, true),
    ],
  },
  "emergency-delayed": {
    situation: "During the confusion, a coworker notices that the guest is difficult to wake and breathing abnormally.",
    prompt: "How should you recover from the earlier delay?",
    choices: [
      choice("Call 911 immediately, follow dispatcher instructions and alert management.", "Do not delay emergency assistance further.", null, true),
      choice("Wait for the manager to finish another task before calling.", "Emergency help should not wait for routine tasks.", null),
      choice("Assume the guest will sleep it off.", "Reduced responsiveness and abnormal breathing may indicate an emergency.", null),
    ],
  },
};

export type ShiftHistory = readonly number[];
export function replayShift(history: ShiftHistory) {
  let nodeId: string | null = SHIFT_START;
  const decisions: { nodeId: string; prompt: string; selected: Choice; preferred: Choice }[] = [];
  for (const index of history) {
    if (nodeId === null || !Number.isInteger(index) || index < 0 || index > 2) {
      throw new RangeError("Invalid shift path");
    }
    const node: ShiftNode = SHIFT_NODES[nodeId];
    if (!node) throw new Error("Missing shift node");
    const selected: Choice = node.choices[index];
    const preferred = node.choices.find(c => c.preferred);
    if (!preferred) throw new Error("Missing preferred response");
    decisions.push({ nodeId, prompt: node.prompt, selected, preferred });
    nodeId = selected.next;
  }
  return { nodeId, node: nodeId === null ? null : SHIFT_NODES[nodeId], decisions,
    preferredCount: decisions.filter(d => d.selected.preferred).length, finished: nodeId === null };
}
