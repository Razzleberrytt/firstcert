export type CourseSection = {
  heading: string;
  body: string;
};

export type CourseLesson = {
  id: string;
  title: string;
  plannedMinutes: number;
  objective: string;
  sections: readonly CourseSection[];
  exercise: { prompt: string; modelResponse: string };
  sources: readonly string[];
};

// Editorial draft for reviewer/instructor use. "plannedMinutes" is NOT verified
// instructional time or proof of TABC-approved curriculum delivery.
export const COURSE_VERSION = "draft-2026-12-16-01";
export const COURSE_LESSONS: readonly CourseLesson[] = [
  {
    id: "responsibility",
    title: "Your role in responsible service",
    plannedMinutes: 20,
    objective: "Separate training, state permit issuance, employer policy, and immediate responsibility to protect patrons.",
    sections: [
      { heading: "What responsible service means", body: "The server is not just an order taker. Responsible alcohol service means looking for signs that a sale should not occur, checking age when required, watching changes in behavior, communicating with coworkers, and refusing a sale when necessary. The purpose of Tennessee's professional alcohol-server rules is preventing intoxication-related harm. Protecting patrons and employees is part of ordinary service, not a punishment or accusation." },
      { heading: "Training is not a permit", body: "A certificate of successful course completion, when issued by an approved program, is separate from the server permit issued by the Tennessee Alcoholic Beverage Commission (TABC). The applicant uses the state's Regulatory Licensing and Permitting System (RLPS) for the permit application. Do not tell a patron, coworker, or trainee that completing this preview grants legal authority to serve." },
      { heading: "Know the boundaries", body: "The kind of alcoholic beverage sold, the establishment's license, local requirements, and employee duties affect which permits and policies apply. Managers whose duties affect alcohol sales may also need appropriate permits. Ask management to verify the establishment's actual license conditions. Do not guess at location-specific serving hours or exceptions." },
      { heading: "Three distinct records", body: "Keep separate facts for (1) the learner's actual approved course completion, (2) a certified provider's transmission of results to the state, and (3) a permit actually issued by TABC. Proof that a provider attempted to send a roster is not proof that TABC accepted it or issued a permit. This is especially important when a newly hired employee is waiting to begin a permitted duty." },
      { heading: "Practical service decisions", body: "A successful service interaction can involve a friendly greeting, a valid identification check, an attentive second look during the visit, and a respectful refusal. If an unsafe condition arises, involve management early. The house may adopt stricter policies than the minimum legal standard. You should know who is empowered to remove alcohol, handle a threat, or arrange a safe ride." },
    ],
    exercise: {
      prompt: "A new employee says, 'I finished the online lesson, so I already have my Tennessee server permit.' What would you say?",
      modelResponse: "Explain that instruction and a state-issued permit are different. Check the approved-training requirements and the employee's actual state permit status with management; never treat this practice course as official completion.",
    },
    sources: ["https://www.tn.gov/abc/permitting/server.html", "https://www.tn.gov/abc/alcohol-awareness/server-training-program.html"],
  },
  {
    id: "bac",
    title: "Alcohol, BAC, and absorption",
    plannedMinutes: 35,
    objective: "Explain how alcohol enters the bloodstream, what BAC describes, and why drink counts do not prove fitness for service.",
    sections: [
      { heading: "Ethanol and the nervous system", body: "Beverage alcohol (ethanol) affects communication across brain circuits involved in memory, balance, speech, attention, and judgment. Reaction time and decision-making can change before dramatic intoxication appears; a guest who speaks clearly may still struggle to follow a conversation or make safe choices. A server cannot measure brain function or diagnose impairment from one sign. Observe changes over the visit, avoid assuming a quiet or experienced drinker is unimpaired, and consult management when an additional sale may be unsafe." },
      { heading: "What BAC actually measures", body: "Blood alcohol concentration (BAC) describes alcohol present in blood as a proportion, commonly stated as a percentage. A BAC value does not tell a server exactly how many drinks were consumed, when alcohol was absorbed, or whether a particular guest may safely receive another drink. Driving-related numerical limits are not a safe-service target or permission to serve someone who is visibly intoxicated." },
      { heading: "Absorption and the influence of food", body: "Alcohol moves from the stomach and intestine into the bloodstream. Food, especially before or during drinking, can slow absorption compared with an empty stomach, but it does not remove alcohol already consumed. After a rapid round of drinks, BAC can keep rising as alcohol is absorbed even if drinking stops. This delayed rise is one reason to watch the whole visit instead of only the most recent order." },
      { heading: "Dose, strength, and speed", body: "Drink size is not a reliable count of alcohol dose. A larger pour, a higher-proof spirit, a strong mixed drink, or multiple drinks in a short period can produce more exposure than a single standard serving. Keep track of the type and number of drinks served at your own station while remembering that patrons may have consumed alcohol elsewhere before arrival." },
      { heading: "Metabolism is not a quick fix", body: "The body metabolizes alcohol over time, predominantly in the liver. Coffee, a cold shower, exercise, or a meal does not instantly sober someone up. Avoid calculating a guaranteed 'safe to drive' time from number of drinks. If a guest may be impaired, encourage a safe transportation plan and involve management rather than relying on a rule of thumb." },
      { heading: "Use trends, not formulas", body: "Watch for changes: growing volume of speech, loss of balance, repeated orders, slowed responses, or confusion. Document observable facts without diagnosing. Personal characteristics and drinking patterns vary, so a prediction formula must never replace direct observation and cautious intervention." },
    ],
    exercise: {
      prompt: "Someone consumed two strong cocktails quickly, then ordered food and says the meal immediately 'canceled' the alcohol. How do you respond?",
      modelResponse: "Food can affect absorption, but it does not erase consumed alcohol. Continue to observe the guest, consider delaying further alcohol, and apply service policy based on observable impairment.",
    },
    sources: ["https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much", "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose", "https://www.niaaa.nih.gov/publications/alcohol-and-brain-overview"],
  },
  {
    id: "impairment",
    title: "Behavior, drugs, and emergencies",
    plannedMinutes: 30,
    objective: "Recognize observable impairment, describe limits on identifying possible problem drinking, and know when immediate emergency help takes priority.",
    sections: [
      { heading: "Signs to observe", body: "Possible signs include slurred or unusually loud speech, loss of coordination, an unsteady walk, difficulty focusing, poor judgment, escalating agitation, and repeated forgetfulness. One sign alone may have another explanation; a pattern or sudden change calls for caution. Focus on specific behavior rather than stereotypes, disability, appearance, or personal assumptions." },
      { heading: "A person's tolerance does not make service safe", body: "Someone who drinks frequently may show fewer obvious effects at a given level of exposure. That does not guarantee intact judgment, coordination, or safety. Conversely, a medical or accessibility-related condition can resemble impairment. When unsure, involve a trained manager and follow nondiscriminatory service policy. Avoid accusing the guest of having a substance-use disorder." },
      { heading: "Recognizing possible problem drinking without diagnosing", body: "Tennessee's required curriculum includes identifying possible problem drinkers. This does not make a server a clinician. Alcohol use disorder is a medical condition assessed by qualified health professionals; a guest's appearance, disability, age, or one visit does not establish it. A person may choose to share that drinking has caused problems, has been difficult to control, or has affected responsibilities. Respond without judgment, protect the person's privacy, and refer questions about health or treatment to a qualified professional or support resource. For service decisions, focus on current observable behavior, immediate safety, and workplace policy—not a diagnosis or assumptions about someone's history." },
      { heading: "Combining substances", body: "Alcohol may interact harmfully with prescription medicines, over-the-counter products, sedatives, opioids, cannabis, and other psychoactive substances. Some medicines combined with alcohol can worsen drowsiness, coordination, or reaction time; opioids and certain sedatives can increase dangerous breathing suppression. A legally prescribed medication does not guarantee a safe alcohol combination. Servers should not ask for diagnoses, prescribe remedies, or guess which drug a guest has taken. Focus on observable risk, avoid adding alcohol when service may be unsafe, consult management, and call 911 promptly for severe warning signs." },
      { heading: "Recognizing possible alcohol overdose", body: "An unconscious or difficult-to-wake person, slow or irregular breathing, seizures, repeated vomiting with reduced responsiveness, or a change in skin color may indicate a medical emergency. Call 911 promptly, follow dispatcher instructions, and alert the manager. Do not leave the person alone or assume sleep will solve the problem. Do not give coffee or force water into someone who cannot safely swallow." },
      { heading: "Record observations, not diagnoses", body: "When documenting a refusal or emergency, write exact observations and actions: time, drinks the business served, the guest's behavior, who assisted, and what emergency services were contacted. Avoid conjecture such as 'definitely on drugs.' Privacy and retention rules apply to operational incidents; this private course preview does not collect guest or employee reports." },
    ],
    exercise: {
      prompt: "A guest is suddenly hard to wake and breathing abnormally. What is the priority?",
      modelResponse: "Treat it as a possible emergency: call 911 immediately, summon the manager and follow dispatcher guidance. Do not serve alcohol, leave the person alone, or try to sober them with coffee.",
    },
    sources: ["https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose", "https://www.niaaa.nih.gov/publications/alcohol-metabolism", "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/harmful-interactions-mixing-alcohol-with-medicines", "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-alcohol-use-disorder"],
  },
  {
    id: "identification",
    title: "Age verification and identification",
    plannedMinutes: 30,
    objective: "Use a consistent, respectful ID-check process and refuse transactions when age cannot be established.",
    sections: [
      { heading: "The legal age distinction", body: "In Tennessee, the minimum age for a server permit is generally 18, with additional restrictions in establishments permitting smoking; this is not the legal age to buy alcohol. Customers must be at least 21 to purchase beverage alcohol. Never confuse a server's employment eligibility with a customer's purchase eligibility. Ask management about the establishment's license and age-check policy." },
      { heading: "The check itself", body: "Ask for appropriate identification before serving where required by law or house policy. Review whether the document is valid and current; examine its photograph, birth date, expiration date, and signs of alteration. Compare it with the person presenting it. Determine the guest's age based on the full date of birth and current date, not their apparent confidence or a companion's assurance." },
      { heading: "Types of identification", body: "Tennessee's training rule calls for teaching appropriate identification, including driver's licenses, military identification, passports, and other identification cards. Acceptance depends on applicable law, document validity, and the establishment's policy. Do not claim that every document in a category, every digital image, or a photograph of a card is acceptable. When authenticity is uncertain, ask a manager or refuse the sale under policy." },
      { heading: "Common warning signs", body: "Watch for damaged or mismatched photographs, irregular formatting, an expired card, altered dates, a document that belongs to someone else, and a customer who will not present the identification for normal inspection. Scanning or physical security marks can assist but do not replace a direct age check. Handle documents lawfully and avoid unnecessary copying or retention of personal data." },
      { heading: "Group service and third-party sales", body: "A lawful purchaser may attempt to obtain alcohol for an underage person. When you observe sharing or attempted transfer to someone who cannot legally be served, stop the unsafe service, communicate with management, and document observations according to policy. Checking one person's ID does not authorize serving unidentified members of a group." },
    ],
    exercise: {
      prompt: "A guest looks 25 but has only a photo of an ID on a phone; a friend promises the guest is 23. What do you do?",
      modelResponse: "Do not rely on appearance, the friend's statement, or a photo as proof. Follow the business's lawful ID policy and involve the manager; do not sell until acceptable proof of age is established.",
    },
    sources: ["https://www.tn.gov/abc/permitting/server.html", "https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf", "https://tabcsupport.tn.gov/hc/en-us/articles/49442140635540-How-old-do-you-have-to-be-to-obtain-a-server-permit"],
  },
  {
    id: "monitoring",
    title: "Monitoring and early intervention",
    plannedMinutes: 35,
    objective: "Notice changes in patron behavior early and intervene before unsafe service escalates.",
    sections: [
      { heading: "Begin at the first contact", body: "Observe the guest's baseline behavior when they arrive. The customer may have consumed alcohol before entering, so the first order is not proof of sobriety. Record relevant orders in the point-of-sale workflow. Communicate discreetly across shift changes so that another server does not unknowingly continue unsafe service." },
      { heading: "Intervention points", body: "Consider action when behavior deteriorates, a customer orders rapidly, an ID is doubtful, one guest tries to obtain drinks for an underage companion, or coworkers report a concern. A suspected problem does not require a confrontation. Slowing service, offering nonalcoholic options, and asking management to observe are practical early steps." },
      { heading: "Do not use math as permission", body: "An internal drink log can help the team communicate, but it cannot certify that someone is legally safe for another drink or safe to drive. Strong beverages differ in alcohol content and guests may drink outside the business. If you see clear signs of intoxication, you should not continue service merely because a numerical estimate seems low." },
      { heading: "Situational awareness", body: "Look beyond the individual: a group pressing someone to drink, escalating verbal conflict, a person planning to drive despite obvious impairment, or a guest whose medical condition appears to be worsening. Know how to summon security, management, and emergency help. Maintain a safe distance if a situation becomes threatening." },
      { heading: "Team coordination", body: "Use neutral, specific information such as 'Table 8 has had two strong cocktails here, and the guest is stumbling; please help me stop alcohol service.' A coworker's judgment can be useful, but management support does not remove the server's responsibility to avoid an unsafe sale." },
    ],
    exercise: {
      prompt: "A table moves to another section after you stopped alcohol service. How should the incoming server be informed?",
      modelResponse: "Tell the coworker and manager promptly and discreetly about the observed signs and refusal so that moving tables cannot restart alcohol service.",
    },
    sources: ["https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf", "https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much"],
  },
  {
    id: "refusal",
    title: "Refusing service and de-escalating conflict",
    plannedMinutes: 35,
    objective: "Practice brief, respectful refusals, team handoffs, and safety-first responses.",
    sections: [
      { heading: "A calm refusal structure", body: "State the decision plainly, without arguing about whether someone 'is drunk.' Example: 'I can't serve another alcoholic drink right now. I can bring you water or a nonalcoholic option, and my manager can speak with you.' Maintain an even tone, avoid humiliation, and do not debate legal thresholds. Explain the limit, not a diagnosis." },
      { heading: "Support from coworkers", body: "Tennessee's required curriculum specifically calls for non-confrontational handling and coworker communication. Inform the manager before, or immediately after, refusing service when practical. Prevent another employee from reversing the refusal without understanding the reason. Follow the establishment's policy for removing drinks and settling an account." },
      { heading: "Underage refusal", body: "If age cannot be verified, simply explain that alcohol cannot be sold without acceptable identification. Do not accuse someone of presenting a fake ID unless evidence and policy justify it. Ask management how to handle suspicious documents; avoid grabbing personal property or escalating the confrontation." },
      { heading: "Threats and aggressive behavior", body: "If the guest becomes threatening, prioritize safety: move back, alert coworkers or security, avoid physical confrontation, and call emergency services when needed. Do not block exits or insist on personally controlling the patron. Preserve a factual incident timeline after the danger is over." },
      { heading: "Safe departure", body: "After a refusal, a guest may still intend to drive. When appropriate, offer to arrange a sober driver, rideshare, taxi, or trusted sober companion, following workplace policy, guest choice, and privacy rules. Do not claim that coffee, a meal, or a period calculated from the tab makes someone safe to drive. Make a factual handoff to management; for an imminent danger, use the establishment's safety escalation and emergency response procedures. Staff must not take risky physical action or make unsupported guarantees about sobriety." },
      { heading: "After-action learning", body: "Debrief with the team about what was observed, what language helped, whether the register and other servers were informed, and whether earlier intervention might have worked. Keep reports focused on actions and safety rather than blame. Practice alternate phrases to match different settings while maintaining the same refusal decision." },
    ],
    exercise: {
      prompt: "A guest yells, 'The bartender already said yes, so bring another round!' What is a safe response?",
      modelResponse: "Keep the refusal clear and calm, do not argue, and ask the manager to help. Coordinate with the bartender so no one restarts unsafe service. If threats arise, move to safety.",
    },
    sources: ["https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf", "https://www.cdc.gov/impaired-driving/what-you-can-do/"],
  },
  {
    id: "tennessee",
    title: "Tennessee law, permits, and provider obligations",
    plannedMinutes: 30,
    objective: "Understand the distinction between server eligibility, approved training, state permits, and program compliance.",
    sections: [
      { heading: "TABC and RLPS", body: "The Tennessee Alcoholic Beverage Commission regulates the relevant licenses and server permits. Applicants apply through RLPS. A course provider is not the state and cannot issue a permit. TABC lists approved training providers; FirstCert is not currently one of them and this studio provides no state-approved completion credit." },
      { heading: "Who must be trained", body: "The permit requirements depend on the establishment's on-premise license and the worker's duties. According to TABC, applicants generally must be at least 18, must complete a TABC-certified program within the required application window, and must satisfy state eligibility requirements. A separately published TABC help article says staff at establishments permitting smoking must be at least 21. Check the latest official guidance for your actual workplace." },
      { heading: "Permit timing and application", body: "TABC describes a 61-day grace period for eligible newly hired servers and different rules for expired permits; it is not permission for everyone to serve indefinitely without proper authorization. TABC's server-permit page says permits issued beginning January 1, 2025 are valid for two years. The state application has separate documentation and a nonrefundable $20 fee according to the published rules. Never promise a precise permit issuance time." },
      { heading: "Training provider requirements", body: "Tennessee Rule 0100-08-.04 requires approval of the program and disclosure of the curriculum; it addresses trained instructors, accessible instruction, printed materials, examination, records, and reporting successful trainees with a $15 fee per individual. Such provider obligations cannot be satisfied by turning on a website flag. The state must evaluate this particular curriculum and delivery model." },
      { heading: "Duration conflict: disclose and seek a decision in the application", body: "The May 2024 published Chapter 0100-08 contains an unresolved discrepancy: Rule .02(7) describes five hours of classroom instruction within successful completion, while Rule .04(1)(d)(1) describes at least three and one-half hours of instruction excluding breaks. Rule .04(1)(d)(3) also says qualified instructors must be present during training sessions; the published text does not explain how that requirement applies to a fully self-paced online course. This uncertainty does not stop FirstCert from completing its course materials or preparing a program application. The application should accurately describe the proposed duration and self-paced format and identify the conflicting rule passages for the Commission's review. Other providers' online approvals or advertised course lengths do not establish that FirstCert's course qualifies. Do not offer state-credit training or claim approval until the Commission certifies this program and the required trainers." },
      { heading: "Exam and reassessment", body: "The published rule requires a score of at least 70% on a qualifying exam. Rule .05 says a failed attendee should contact the certified provider to schedule a second exam within 30 days; absent a scheduled second exam in that period, another complete training is required. This internal practice quiz may demonstrate comprehension but is not a regulated exam, and its scores cannot justify a training certificate." },
    ],
    exercise: {
      prompt: "Someone sees a 'practice passed' screen and asks for a state permit that afternoon. What are the correct next steps?",
      modelResponse: "Explain that the practice score earns no course credit. An actual approved provider and qualified instructor must fulfill the approved training/exam obligations, and the individual must follow TABC's separate permit application and approval process.",
    },
    sources: ["https://www.tn.gov/abc/permitting/server.html", "https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html", "https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf"],
  },
  {
    id: "scenarios",
    title: "Integrated service scenarios and review",
    plannedMinutes: 15,
    objective: "Apply observation, ID checks, intervention, team communication, and emergency priorities together.",
    sections: [
      { heading: "Scenario: unexpected group arrival", body: "A party arrives after visiting another venue. One guest orders drinks for everyone, one has no acceptable identification, and a second guest walks unsteadily. Separate the issues: do not serve the unidentified guest; observe the other guest and consider stopping service; notify the manager. The order placed by the first guest does not eliminate the checks for other patrons." },
      { heading: "Scenario: shift handoff", body: "During a crowded shift, a customer already refused service asks a replacement bartender for a strong drink. Share relevant observations and the refusal discreetly at the shift change. Do not present an unsupported diagnosis. Agree on which manager will respond and how the point-of-sale team will avoid inadvertent service." },
      { heading: "Scenario: possible overdose", body: "A previously loud customer becomes unresponsive with abnormal breathing. This is not merely a routine refusal; call 911, notify management, follow dispatcher instructions, and protect the person from additional harm while waiting for responders. No beverage, food, or quick sobriety trick substitutes for urgent professional help." },
      { heading: "Self-check", body: "Before finishing, explain aloud the difference between an approved course and the state permit; what BAC does and does not tell you; three observational signs requiring intervention; why food cannot immediately sober a person; how to inspect identification; one calm refusal; and when to call emergency services. Then use the 40-question practice knowledge check." },
      { heading: "Course preview limitations", body: "This version is an educational and software-quality prototype. Planned minutes are curriculum design allocations, not validated active instructional time. The page does not authenticate trainee identity, record tamper-resistant attendance, verify presenter supervision, produce certificates, or send results to TABC. None of its scores confer eligibility to apply for a server permit." },
    ],
    exercise: {
      prompt: "In one sentence, state what FirstCert must still obtain before offering a recognized course.",
      modelResponse: "FirstCert must prepare and submit its own program application with the actual curriculum, materials, delivery plan, exam and reporting approach, and obtain the required program and trainer approvals before offering recognized training. The unanswered inquiry email is not a prerequisite to preparing that application.",
    },
    sources: ["https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf", "https://www.tn.gov/abc/alcohol-awareness/server-training-program.html"],
  },
];

export const TOTAL_PLANNED_MINUTES = COURSE_LESSONS.reduce(
  (sum, lesson) => sum + lesson.plannedMinutes,
  0,
);
