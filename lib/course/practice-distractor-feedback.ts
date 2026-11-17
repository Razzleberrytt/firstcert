/**
 * Server-only editorial misconception notes for the 40 draft private
 * NONCREDIT practice items. One explanation per wrong option (120 in total).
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
  { questionId: "R02", wrongChoiceNotes: {
    0: "A provider's completion document records a training milestone; the Tennessee server permit is a separate state-issued credential, not the same document.",
    1: "Completing instruction does not guarantee that the state will issue a permit on the same day or waive its own application and review requirements.",
    3: "Training completion does not exempt a restaurant server from appropriate age-verification duties during later alcoholic beverage sales.",
  } },
  { questionId: "R05", wrongChoiceNotes: {
    0: "A software log marked sent records an attempted action, not the state's separate decision to issue an individual server permit.",
    1: "Without evidence of receipt and acceptance, a provider-side transmission entry cannot prove that TABC actually accepted a submitted roster.",
    3: "A transmission log concerns the provider's attempted submission; it does not establish that any separate state fee was paid.",
  } },
  { questionId: "B01", wrongChoiceNotes: {
    0: "Counting beverages is not the definition of BAC; drinks vary in size and strength, so a simple beverage count cannot state a blood concentration.",
    2: "A bar admission or workplace credential is unrelated to BAC, which describes alcohol measured in the bloodstream rather than permission to enter.",
    3: "Body absorption charts may be teaching aids, but BAC is a measure of alcohol concentration in blood, not the name of a chart.",
  } },
  { questionId: "B04", wrongChoiceNotes: {
    0: "Clear speech does not by itself rule out changes in judgment and attention; the observed mistakes still warrant a careful safety decision.",
    2: "Waiting until a guest cannot stand ignores earlier observable changes in attention and decision-making that may matter for safe service.",
    3: "The number of drinks bought locally cannot certify this guest is unimpaired, especially when there are concrete changes in behavior.",
  } },
  { questionId: "B05", wrongChoiceNotes: {
    0: "A coffee break does not eliminate alcohol already in the bloodstream or establish that a guest has become safe to drive.",
    1: "One hour per drink is not a reliable personal clearance formula, because alcohol dose, timing, and the person can vary.",
    2: "A shower can change how someone feels but does not provide an objective assessment of alcohol-related driving impairment.",
  } },
  { questionId: "I01", wrongChoiceNotes: {
    1: "An accent is a language characteristic, not evidence that a guest is intoxicated; rely on behavior rather than stereotypes.",
    2: "Casual clothing does not measure alcohol-related impairment or justify an adverse service decision by itself.",
    3: "Ordering water is not a sign of intoxication; look for actual changes in coordination, speech, and other safety-relevant behavior.",
  } },
  { questionId: "I04", wrongChoiceNotes: {
    0: "Coffee is not an emergency treatment for a person who is unresponsive and breathing abnormally; seek emergency services immediately.",
    1: "Abnormal breathing and unresponsiveness are emergency warning signs, so waiting for sleep could dangerously delay medical assistance.",
    3: "Offering more alcohol during a suspected overdose would not address abnormal breathing and could worsen an already dangerous situation.",
  } },
  { questionId: "I05", wrongChoiceNotes: {
    0: "A server should not request an exact diagnosis or prescribe medication adjustments; the relevant task is a cautious service and safety decision.",
    1: "A legally prescribed medication can still interact with alcohol, and a guest's reported drowsiness is a reason to avoid unsafe additional service.",
    3: "Legal status alone says nothing about whether combining alcohol with a substance is safe; observe risks and consult appropriate staff.",
  } },
  { questionId: "D01", wrongChoiceNotes: {
    0: "Sixteen is below the ordinary legal purchase age of 21; employee-age rules are a separate question from who may purchase beverage alcohol.",
    1: "Eighteen can be relevant to server-permit eligibility, but it is not the ordinary age for purchasing alcoholic beverages in Tennessee.",
    2: "Being twenty does not meet the ordinary purchase-age threshold; the purchaser must be at least twenty-one.",
  } },
  { questionId: "D02", wrongChoiceNotes: {
    1: "A blanket minimum of twenty-one for every server permit overlooks the general eighteen-year minimum and venue-specific additional restrictions.",
    2: "Sixteen does not meet Tennessee's general minimum age to apply for an alcohol server permit.",
    3: "Twenty-five is not Tennessee's ordinary permit-application minimum; confirm the actual rule and any applicable venue restrictions.",
  } },
  { questionId: "D04", wrongChoiceNotes: {
    0: "A photo shown on a phone is not automatically acceptable proof of age; apply the law and venue's verified ID procedure rather than assuming validity.",
    1: "A friend's verbal assurance is not a substitute for acceptable age evidence when the guest has not presented a sufficient document.",
    3: "Appearance-based guessing cannot establish whether a guest meets the purchase-age requirement or whether the document requirement is satisfied.",
  } },
  { questionId: "D05", wrongChoiceNotes: {
    0: "The person paying may be of legal age while alcohol is being transferred to someone who is not; assess each relevant guest and the transaction.",
    1: "The size of a tip does not change safeguards against supplying alcohol to someone who may be underage.",
    3: "Clothing is not reliable evidence of age or an answer to concerns about an adult obtaining drinks for an unidentified companion.",
  } },
  { questionId: "M05", wrongChoiceNotes: {
    0: "A small number of purchases at this venue does not negate observed stumbling or rule out alcohol consumed before arrival.",
    2: "Guests cannot override safety procedures simply by declaring that additional service is acceptable.",
    3: "A restaurant server is not expected to perform a BAC test; describe observed concerns and obtain manager support instead.",
  } },
  { questionId: "F02", wrongChoiceNotes: {
    1: "A prolonged argument can escalate a refusal, whereas Tennessee's training requirements emphasize non-confrontational handling.",
    2: "Keeping relevant coworkers uninformed can lead to an inconsistent refusal and ignores the required emphasis on coworker support.",
    3: "Mathematical drinking estimates cannot replace calm communication and attention to observable safety issues during service.",
  } },
  { questionId: "F04", wrongChoiceNotes: {
    0: "A patron's apparent age cannot automatically replace acceptable identification under the applicable venue and legal procedure.",
    2: "A bartender cannot simply disregard applicable age-verification requirements or the establishment's lawful service policy.",
    3: "Another person's document does not establish the requesting patron's own age or identity.",
  } },
  { questionId: "F05", wrongChoiceNotes: {
    0: "Coffee does not provide a reliable safe-to-drive determination; practical sober transportation help is safer than a reassurance.",
    2: "A tab shows only known sales and cannot calculate a guaranteed safe departure time or account for earlier drinking.",
    3: "Reversing a safety-based refusal solely to avoid an upset guest undermines the decision and can increase alcohol-related risk.",
  } },
  { questionId: "T01", wrongChoiceNotes: {
    0: "A provider's own website can describe a program, but it cannot create official approval by declaring itself certified.",
    2: "Enrollment is not regulatory authorization; the first customer cannot decide whether the provider meets TABC requirements.",
    3: "A payment processor can handle transactions, but it does not determine whether the state has approved the training program.",
  } },
  { questionId: "T02", wrongChoiceNotes: {
    0: "One month is not the validity period stated for permits issued from January 2025 on TABC's dedicated server-permit page.",
    1: "One year is not the period stated for permits issued from January 2025 on the dedicated page; other TABC guidance conflicts and still needs reconciliation.",
    3: "Ten years is not supported by TABC's dedicated page for permits issued from January 2025; verify the stated effective date and unresolved FAQ discrepancy.",
  } },
  { questionId: "T03", wrongChoiceNotes: {
    0: "Fifty percent is below the published training-rule minimum of seventy percent for a qualifying examination.",
    1: "Sixty percent is also below the published minimum; the rule describes a threshold of at least seventy percent.",
    3: "One hundred percent is not the statewide published minimum, although an approved program may adopt a higher passing requirement.",
  } },
  { questionId: "T04", wrongChoiceNotes: {
    0: "The count of choices in an internal quiz does not resolve the published rule's conflicting instructional-duration language.",
    2: "Whether water is served during a session is unrelated to determining which published duration requirement governs FirstCert.",
    3: "Giving an exam a title does not clarify the training-duration discrepancy; FirstCert needs authoritative written direction.",
  } },
  { questionId: "T05", wrongChoiceNotes: {
    0: "Published Rule .05 describes a second examination process, not an unlimited series of automatic same-day retakes.",
    2: "A training provider cannot sell someone a state permit in place of complying with state permit and examination procedures.",
    3: "A failed qualifying examination does not automatically excuse completion or retake requirements described in the published rule.",
  } },
  { questionId: "S01", wrongChoiceNotes: {
    0: "An older payer does not resolve another guest's missing age evidence or the separate impairment concern within the party.",
    2: "Serving a group does not remove the need to address each guest's age and observable safety concerns.",
    3: "A stronger drink would not solve the identification or impairment problem and could increase harm.",
  } },
  { questionId: "S03", wrongChoiceNotes: {
    1: "Finishing a tab is not the priority when someone is unresponsive; emergency assessment and a 911 call come first.",
    2: "Coffee cannot reverse a suspected alcohol overdose, particularly for an unresponsive person who may not safely swallow.",
    3: "Recording or sharing a video delays help and disregards the guest's privacy during a possible medical emergency.",
  } },
  { questionId: "S04", wrongChoiceNotes: {
    0: "A private knowledge check cannot issue a state permit; permit issuance and approved training are separate processes.",
    1: "Passing the noncredit demonstration does not unlock an authorized provider's real completion certificate.",
    3: "Practice scoring does not transmit a government roster or establish that state training records have been accepted.",
  } },
  { questionId: "S05", wrongChoiceNotes: {
    0: "A running timer measures elapsed time, not whether qualifying instruction, approved duration or instructor supervision actually occurred.",
    2: "Another provider's certification does not transfer to FirstCert; the applicant must obtain its own program-specific authorization.",
    3: "Passing a noncredit quiz demonstrates only draft practice performance; it does not establish compliant delivery or regulatory approval.",
  } },
];

const noteIndex = new Map(PRACTICE_DISTRACTOR_NOTES.map(entry => [entry.questionId, entry]));
/** Called exclusively after verified submission in the server-side review builder. */
export function feedbackForWrongChoice(questionId: string, answerIndex: number): string | null {
  return noteIndex.get(questionId)?.wrongChoiceNotes[answerIndex] ?? null;
}
