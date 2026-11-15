import { COURSE_LESSONS } from "./curriculum";

export type AgendaSegment = {
  title: string;
  minutes: number;
  mode: "instruction" | "guided demonstration" | "discussion" | "scenario" | "knowledge review";
  instructorActions: string;
  learnerActions: string;
};

export type LessonAgenda = {
  lessonId: string;
  segments: readonly AgendaSegment[];
};

// Draft pacing exercise for editorial review, NOT evidence of real instructor
// supervision, student attention, or TABC-compliant instructional minutes.
export const INSTRUCTOR_AGENDA: readonly LessonAgenda[] = [
  { lessonId: "responsibility", segments: [
    { title: "Purpose and safety roles", minutes: 5, mode: "instruction", instructorActions: "Define safe serving as preventing harm rather than maximizing sales. Explain the distinction between observation, refusal, and escalation. Ask learners to identify who controls an alcohol sale at their workplace.", learnerActions: "Describe two server actions that could prevent an unsafe sale and one circumstance requiring management." },
    { title: "Provider, state and employer responsibilities", minutes: 5, mode: "guided demonstration", instructorActions: "Draw three columns titled training, provider transmission and TABC permit. Have learners place sample statements under the correct column; correct confusion over state-issued credentials.", learnerActions: "Sort course completion, roster sending, and permit issuance into three separate milestones." },
    { title: "Workplace policy and license review", minutes: 5, mode: "discussion", instructorActions: "Ask which license category applies to a hypothetical restaurant and why local policies may be stricter. Explain that unknown license conditions must be checked with management rather than guessed.", learnerActions: "Identify two unknown business-specific policies to ask a manager about." },
    { title: "New-hire misconception", minutes: 5, mode: "scenario", instructorActions: "Present a new hire claiming this practice course itself provides legal permission to serve. Walk through the safe response and where official state permit status is verified.", learnerActions: "Role-play explaining the correct next steps without falsely promising an approval time." },
  ] },
  { lessonId: "bac", segments: [
    { title: "How alcohol affects the nervous system", minutes: 7, mode: "instruction", instructorActions: "Explain that alcohol impairs attention, judgment and coordination. Discuss why apparent confidence and tolerance do not demonstrate safety.", learnerActions: "Name three skills that can change before dramatic intoxication appears." },
    { title: "BAC: measurement and limitations", minutes: 8, mode: "guided demonstration", instructorActions: "Introduce BAC as blood concentration, not as a count of glasses. Compare two fictional drink sizes with different alcohol strengths and challenge learners to identify why the same glass count is misleading.", learnerActions: "Explain why drink size, strength, earlier drinking and time defeat an oversimplified BAC guess." },
    { title: "Absorption and food", minutes: 7, mode: "instruction", instructorActions: "Trace alcohol moving from the gut into blood and distinguish absorption from metabolism. Contrast a guest who ate with one who drank quickly on an empty stomach.", learnerActions: "Explain why food can slow absorption but cannot instantly remove alcohol." },
    { title: "Recognizing common sobriety myths", minutes: 7, mode: "discussion", instructorActions: "Present coffee, a cold shower, exercise and a meal as suggested fixes. Explain why none immediately reverses impairment and ask for safer actions.", learnerActions: "Practice refusing to promise a safe-to-drive time and offering safer transport." },
    { title: "Cocktail scenario", minutes: 6, mode: "scenario", instructorActions: "Describe a customer finishing two high-proof cocktails and immediately ordering food. Ask which observations and team discussions should precede any further service.", learnerActions: "Produce a short, factual observation-and-action plan." },
  ] },
  { lessonId: "impairment", segments: [
    { title: "Observable impairment", minutes: 6, mode: "instruction", instructorActions: "Review speech, gait, reaction, attention and behavior. Separate objective observations from unsupported assumptions about personality, culture or disability.", learnerActions: "Rewrite three subjective accusations into objective descriptions." },
    { title: "Tolerance and disability considerations", minutes: 6, mode: "discussion", instructorActions: "Explain why tolerance can mask signs and why disability can resemble impairment. Model respectful consultation with a manager without asking for diagnosis.", learnerActions: "Choose safe, nondiscriminatory actions in two ambiguous cases." },
    { title: "Alcohol and other drugs", minutes: 6, mode: "instruction", instructorActions: "Explain possible interactions with sedatives, opioids, cannabis and medications without prescribing or diagnosing. Emphasize that additional alcohol can worsen impairment.", learnerActions: "Identify when to stop alcohol service and involve a manager." },
    { title: "Emergency warning signs", minutes: 6, mode: "guided demonstration", instructorActions: "Describe a guest difficult to awaken with abnormal breathing. Walk through calling 911, following dispatcher instructions, notifying the team and avoiding unsafe home remedies.", learnerActions: "State the emergency response sequence and two actions never to attempt." },
    { title: "Incident documentation practice", minutes: 6, mode: "scenario", instructorActions: "Give a fictional timeline of a guest's behavior and actions. Ask learners to produce concise, time-ordered notes without sensitive speculation.", learnerActions: "Create a sample incident summary using only observable behavior and actions." },
  ] },
  { lessonId: "identification", segments: [
    { title: "Age rules: purchaser versus server", minutes: 6, mode: "instruction", instructorActions: "Contrast the generally 18-year server permit eligibility with the 21-year purchaser requirement, plus workplace-specific exceptions. State that passing a course does not issue a permit.", learnerActions: "Answer two age-distinction examples and identify where to verify local restrictions." },
    { title: "Inspecting an identification", minutes: 8, mode: "guided demonstration", instructorActions: "Use fictional sample cards to demonstrate checking photograph, date of birth, expiration, obvious alterations and matching person. Emphasize only acceptable identification under actual law and policy.", learnerActions: "Walk through the document check aloud without collecting personal data." },
    { title: "Recognizing suspect documents", minutes: 6, mode: "discussion", instructorActions: "Present a damaged card, expired document, phone photo and someone else's card. Have learners decide which questions to escalate instead of relying on assumptions.", learnerActions: "Describe why a scanned image or companion assurance is not automatically acceptable." },
    { title: "Underage sharing", minutes: 5, mode: "scenario", instructorActions: "Describe a lawful buyer who attempts to pass drinks to an underage companion. Discuss refusal, manager escalation and factual records.", learnerActions: "Role-play stopping the unsafe transfer respectfully." },
    { title: "Practice checks", minutes: 5, mode: "knowledge review", instructorActions: "Ask learners to articulate a complete ID-check process and the difference between a provider's credentials and a patron's identification.", learnerActions: "State the checks and three circumstances to decline service pending verification." },
  ] },
  { lessonId: "monitoring", segments: [
    { title: "Observing from arrival", minutes: 7, mode: "instruction", instructorActions: "Explain that patrons may arrive after drinking elsewhere. Compare baseline behavior with a later change; distinguish one isolated sign from a pattern without dismissing obvious danger.", learnerActions: "Record a fictional arrival baseline and two later observations." },
    { title: "Early intervention choices", minutes: 7, mode: "discussion", instructorActions: "Present rapid ordering, disruptive behavior, a dubious ID and suspected sharing. Ask what a server can do before a crisis develops.", learnerActions: "Choose an intervention and state who else to inform." },
    { title: "Orders are evidence, not permission", minutes: 7, mode: "guided demonstration", instructorActions: "Show how an order log can aid teamwork but cannot calculate guaranteed sobriety. Contrast high-proof drinks, outside drinking and an impaired-looking guest with a small venue tab.", learnerActions: "Explain why low local drink counts do not override observed impairment." },
    { title: "Handoff role-play", minutes: 7, mode: "scenario", instructorActions: "Have learners practice a shift-change message about an observed stumble and refused drink. Insist on neutral descriptions, correct table identification and manager escalation.", learnerActions: "Give a 30-second handoff that could prevent another server from providing alcohol." },
    { title: "Prevention debrief", minutes: 7, mode: "knowledge review", instructorActions: "Review missed opportunities in the preceding role-play. Discuss coworker coordination, escalation, and nonalcoholic alternatives.", learnerActions: "Identify an earlier intervention and how to prevent recurrence." },
  ] },
  { lessonId: "refusal", segments: [
    { title: "Why a clear refusal matters", minutes: 6, mode: "instruction", instructorActions: "Explain that refusal should focus on a service decision rather than a label or diagnosis. Contrast useful and provocative wording.", learnerActions: "Rewrite a confrontational refusal into a brief, respectful one." },
    { title: "A repeatable refusal script", minutes: 7, mode: "guided demonstration", instructorActions: "Model setting the limit, offering alternatives, bringing a manager and maintaining calm tone. Have learners try the script for both intoxication and age-check situations.", learnerActions: "Practice two brief refusals without bargaining or promising an exception." },
    { title: "Escalation and personal safety", minutes: 8, mode: "scenario", instructorActions: "Present increasing agitation and a threat. Rehearse disengaging, summoning security, securing exits for staff safety and calling emergency help if necessary. Avoid any instruction to physically restrain patrons.", learnerActions: "Point out the exact moment safety outranks further discussion." },
    { title: "Whole-team consistency", minutes: 7, mode: "discussion", instructorActions: "Role-play the bartender who did not hear the initial refusal. Have the team form a discreet handoff and management communication plan.", learnerActions: "Deliver an accurate factual update and explain the need for consistent decisions." },
    { title: "Transportation and after-action review", minutes: 7, mode: "scenario", instructorActions: "Describe a guest attempting to drive despite possible impairment. Discuss safe rides, escalation, objective reports and follow-up without making legal or medical guarantees.", learnerActions: "Provide a safety-first alternative and document observed facts." },
  ] },
  { lessonId: "tennessee", segments: [
    { title: "The state permit lifecycle", minutes: 6, mode: "instruction", instructorActions: "Explain TABC, RLPS, a recognized training provider and the separate permit decision. Contrast course completion and state issuance.", learnerActions: "Draw the three stages and identify the actor responsible for each." },
    { title: "Workplace and worker eligibility", minutes: 6, mode: "discussion", instructorActions: "Review permit age and documented constraints, establishment licensing and when a manager may need a permit. Flag questions requiring an updated TABC determination.", learnerActions: "Choose which official source or manager to consult for an unfamiliar workplace." },
    { title: "Training-provider compliance", minutes: 6, mode: "instruction", instructorActions: "Summarize curriculum submission, printed materials, instructor supervision, certification and $15 successful-attendee roster fee. Clarify that software cannot replace provider approval.", learnerActions: "Name at least four obligations FirstCert must verify before public training." },
    { title: "Duration conflict and examinations", minutes: 6, mode: "guided demonstration", instructorActions: "Read the current text of 0100-08-.02(7), 0100-08-.04(1)(d)(1), and 0100-08-.05(2) from the official rules; highlight the 5-hour/3.5-hour discrepancy and 70%/second exam provisions.", learnerActions: "Explain why 230 allocated minutes and a browser practice score are not proof of state-compliant completion." },
    { title: "Claims, records and honest communication", minutes: 6, mode: "knowledge review", instructorActions: "Compare sample claims like 'sent', 'received', 'approved', and 'permit issued'. Ask which could safely appear on a student record only with actual evidence.", learnerActions: "Correct three misleading statements and outline a truthful completion-to-permit explanation." },
  ] },
  { lessonId: "scenarios", segments: [
    { title: "Mixed-risk group service", minutes: 3, mode: "scenario", instructorActions: "Describe one group member without valid ID and another visibly unsteady. Ask for independent service decisions rather than approving the group.", learnerActions: "Explain how age and intoxication safeguards apply to different individuals." },
    { title: "Shift-change refusal", minutes: 4, mode: "scenario", instructorActions: "Model an incomplete handoff and have learners repair it with observed facts, time and manager support.", learnerActions: "Deliver a discreet factual refusal update." },
    { title: "Possible overdose and emergency priorities", minutes: 4, mode: "scenario", instructorActions: "Present abnormal breathing and reduced responsiveness. Check rapid recognition of the 911 escalation decision without medical speculation.", learnerActions: "State the emergency response, protection and prohibited fixes." },
    { title: "Final review and next steps", minutes: 4, mode: "knowledge review", instructorActions: "Ask learners to summarize age/ID checks, BAC, interventions, teamwork and state-versus-provider roles. Explain the difference between this practice quiz and a qualifying exam.", learnerActions: "Prepare for the separate 40-question non-credit practice check." },
  ] },
];

export const TOTAL_AGENDA_MINUTES = INSTRUCTOR_AGENDA.reduce((total, lesson) =>
  total + lesson.segments.reduce((subtotal, segment) => subtotal + segment.minutes, 0), 0);

export function checkAgendaAlignment() {
  return COURSE_LESSONS.every((lesson) => {
    const agenda = INSTRUCTOR_AGENDA.find((item) => item.lessonId === lesson.id);
    return agenda && agenda.segments.reduce((sum, item) => sum + item.minutes, 0) === lesson.plannedMinutes;
  });
}
