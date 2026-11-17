/**
 * Server-only editorial misconception notes for the 15 revised private
 * NONCREDIT practice items. One explanation per wrong option (45 in total).
 * Never import from a client component or send before server-confirmed grading.
 * Notes are draft educational guidance, not a regulated exam or legal opinion.
 */
export type DistractorTeachingNote = {
  questionId: string;
  wrongChoiceNotes: Readonly<Record<number, string>>;
};
export const PRACTICE_DISTRACTOR_NOTES: readonly DistractorTeachingNote[] = [
  { questionId: "R01", wrongChoiceNotes: {
    1: "A certified provider may conduct approved instruction, but completion of its course does not itself issue a Tennessee server permit.",
    2: "An employer can verify required workplace documents, but seeing a practice or course score does not turn the employer into the permit issuer.",
    3: "An instructor's supervision concerns how instruction is delivered; it does not confer the state's permit-issuing authority.",
  } },
  { questionId: "R03", wrongChoiceNotes: {
    0: "Standardizing techniques may help train staff, but Tennessee's responsible-service purpose centers on preventing alcohol-related harm.",
    1: "Uniform beverage prices are not the prevention goal stated in the training rules; sales policy does not replace responsible service.",
    2: "Even an approved course completion is separate from a state-issued permit. A private practice result has no permit effect at all.",
  } },
  { questionId: "R04", wrongChoiceNotes: {
    0: "Similar menus do not establish identical alcohol-license categories, operating restrictions, or local procedures.",
    1: "A training example can illustrate a rule, but it cannot replace the actual location's license and written workplace policies.",
    2: "Locations in the same restaurant chain may operate under different licenses or restrictions; verify the specific site.",
  } },
  { questionId: "B02", wrongChoiceNotes: {
    1: "Food may slow alcohol absorption; it does not pull alcohol already circulating in the blood back out.",
    2: "Eating after a drink does not create an immediate stop to absorption from alcohol that was already consumed.",
    3: "Food does not establish one safe drink limit for every person or guarantee fitness for further service or driving.",
  } },
  { questionId: "B03", wrongChoiceNotes: {
    0: "Swallowing the last drink does not end absorption; alcohol already in the digestive tract may still enter the bloodstream.",
    1: "Drinking water does not prevent previously consumed alcohol from continuing to be absorbed.",
    2: "Elimination differs across people and circumstances; a fixed hourly decline cannot be assumed for an individual guest.",
  } },
  { questionId: "I02", wrongChoiceNotes: {
    0: "An assumed disability is not proof of intoxication and cannot substitute for a fair, observation-based service decision.",
    1: "Servers should not demand private medical information to justify a routine alcohol-service decision; describe behavior and consult management.",
    2: "A tab shows only sales at one venue and cannot establish whether observed behavior is safe or whether alcohol was consumed elsewhere.",
  } },
  { questionId: "I03", wrongChoiceNotes: {
    1: "Food does not make a sedative-alcohol combination reliably safe; combining depressants can add impairment and breathing danger.",
    2: "Risk depends on the substances and their effects, not on whether a medication was legally prescribed.",
    3: "Tolerance does not eliminate potentially dangerous sedation or respiratory effects from combining substances.",
  } },
  { questionId: "D03", wrongChoiceNotes: {
    0: "A matching name on a payment card does not establish that the pictured identity document belongs to the person presenting it.",
    1: "Birth year alone ignores the complete birth date, validity, likeness, and possible alterations.",
    2: "A phone picture and adult appearance are not automatically sufficient; the legally acceptable ID type and venue procedure must be verified.",
  } },
  { questionId: "M01", wrongChoiceNotes: {
    1: "Waiting for the first served drink misses signs already present on arrival, including effects of alcohol consumed elsewhere.",
    2: "A new order may prompt reassessment, but responsible observation should not be postponed until a later request.",
    3: "Coworker reports matter, but each server should also observe relevant behavior from the beginning of service.",
  } },
  { questionId: "M02", wrongChoiceNotes: {
    0: "Standardized pours improve records, but drink counts cannot replace direct observation of the guest.",
    1: "An onsite sales record misses earlier drinking, individual differences, and other factors; it cannot prove a safe BAC.",
    3: "A venue chart normally records the alcohol its staff served, not drinks bought or consumed outside the establishment.",
  } },
  { questionId: "M03", wrongChoiceNotes: {
    0: "The next server may not know the earlier refusal and could unintentionally resume unsafe service without an immediate handoff.",
    1: "Documentation for a later shift does not inform colleagues who may be serving this guest right now.",
    2: "A guest can share their perspective, but the service refusal and observed concerns must be communicated by staff, not delegated to the guest.",
  } },
  { questionId: "M04", wrongChoiceNotes: {
    1: "Continuing alcohol service to avoid conflict can increase risk; use calm, early intervention instead.",
    2: "Another guest is not a substitute for staff observation, manager involvement, or the venue's safety procedures.",
    3: "Recording a concern without acting on an immediate service risk leaves the current situation unaddressed.",
  } },
  { questionId: "F01", wrongChoiceNotes: {
    0: "A promise not to drive does not make additional alcohol service safe when there is already a reason to refuse.",
    1: "Declaring a medical or moral judgment can provoke conflict; explain the service decision calmly without diagnosing the guest.",
    2: "Completing another round before a needed refusal undermines the decision and may increase risk.",
  } },
  { questionId: "F03", wrongChoiceNotes: {
    1: "Remaining alone with a threatening guest increases exposure to harm; seek safer positioning and appropriate support.",
    2: "Offering alcohol to placate a threatening guest is not a safe emergency or de-escalation plan.",
    3: "Blocking or physically confronting a threatening guest can endanger staff; get appropriate security or emergency assistance.",
  } },
  { questionId: "S02", wrongChoiceNotes: {
    0: "A bartender cannot make a fully informed service decision without knowing the earlier refusal and the behavior behind it.",
    1: "A note for a later shift does not protect against a second bartender serving the guest immediately.",
    2: "The guest should not be the sole source of a previous staff refusal; coworkers need an accurate, discreet factual handoff.",
  } },
];

const noteIndex = new Map(PRACTICE_DISTRACTOR_NOTES.map(entry => [entry.questionId, entry]));
/** Called exclusively after verified submission in the server-side review builder. */
export function feedbackForWrongChoice(questionId: string, answerIndex: number): string | null {
  return noteIndex.get(questionId)?.wrongChoiceNotes[answerIndex] ?? null;
}
