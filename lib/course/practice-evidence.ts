/**
 * Editorial, NONCREDIT evidence trace for 40 private practice items.
 * Sources support underlying facts or intended decisions, NOT validated questions,
 * qualified instruction, regulatory approval, or confirmed real-time law.
 * Never import the answer-key-bearing practice-exam into a client bundle.
 */
export type PracticeReviewKind = "official-rule" | "science" | "applied-scenario" | "preview-workflow";
export type PracticeHold = "none" | "state-source-conflict" | "written-regulator-interpretation" | "venue-id-policy";
export type PracticeEvidence = {
  questionId: string;
  sourceIds: readonly string[];
  kind: PracticeReviewKind;
  editorialNote: string;
  hold: PracticeHold;
};
export type PrimarySource = { id: string; title: string; url: string; scope: string };

export const QUESTION_SOURCE_CATALOG: readonly PrimarySource[] = [
  { id: "tn-rules", title: "TABC Chapter 0100-08 (May 2024)", url: "https://publications.tnsosfiles.com/rules/0100/0100-08.20240509.pdf", scope: "Official published training rule; confirm superseding rule and written interpretation before launch" },
  { id: "tn-server", title: "TABC server permit requirements", url: "https://www.tn.gov/abc/permitting/server.html", scope: "Dedicated current permit guidance; specifies two-year validity for permits issued since 2025" },
  { id: "tn-programs", title: "TABC certified server training programs", url: "https://www.tn.gov/abc/alcohol-awareness/server-training-program.html", scope: "Program approval depends on Tennessee Alcoholic Beverage Commission" },
  { id: "tn-faq", title: "TABC general frequently asked questions", url: "https://www.tn.gov/abc/public-information-and-forms/frequently-asked-questions.html", scope: "Contains outdated five-year server-permit statement conflicting with dedicated permit page" },
  { id: "tn-age", title: "TABC server permit minimum age (updated June 2026)", url: "https://tabcsupport.tn.gov/hc/en-us/articles/49442140635540-How-old-do-you-have-to-be-to-obtain-a-server-permit", scope: "18 normally; 21 where establishment permits smoking" },
  { id: "tn-minors", title: "TABC laws on minors working at on-premises establishments (Oct 2026)", url: "https://tabcsupport.tn.gov/hc/en-us/articles/54680695719188-Tennessee-Laws-on-Minors-Working-at-ABC-Licensed-On-Premises-Establishments", scope: "Clarifies on-premises worker ages; does not replace retail age-verification guidance" },
  { id: "niaaa-brain", title: "NIAAA alcohol and the brain overview", url: "https://www.niaaa.nih.gov/publications/alcohol-and-brain-overview", scope: "Effects on balance, memory, speech, and judgment" },
  { id: "niaaa-basics", title: "NIAAA basics: how much alcohol is too much", url: "https://www.niaaa.nih.gov/health-professionals-communities/core-resource-on-alcohol/basics-defining-how-much-alcohol-too-much", scope: "Alcohol dose and risk are not determined by count of glasses alone" },
  { id: "niaaa-overdose", title: "NIAAA understanding alcohol overdose", url: "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/understanding-dangers-of-alcohol-overdose", scope: "BAC can rise after drinking stops; life-threatening signs need urgent 911 response" },
  { id: "niaaa-meds", title: "NIAAA harmful interactions with medicines", url: "https://www.niaaa.nih.gov/publications/brochures-and-fact-sheets/harmful-interactions-mixing-alcohol-with-medicines", scope: "Medication-alcohol effects differ; sedatives can increase drowsiness and respiratory danger" },
  { id: "niaaa-metabolism", title: "NIAAA alcohol metabolism", url: "https://www.niaaa.nih.gov/publications/alcohol-metabolism", scope: "Biologic metabolism varies; alcohol and medications can interact" },
  { id: "cdc-driving", title: "CDC preventing impaired driving (reviewed 2026)", url: "https://www.cdc.gov/impaired-driving/what-you-can-do/", scope: "Sober driver, taxi, rideshare and avoiding unsupported driving safety assurances" },
];

export const PRACTICE_EVIDENCE: readonly PracticeEvidence[] = [
  { questionId: "R01", sourceIds: ["tn-server", "tn-rules"], kind: "official-rule", editorialNote: "Authority to issue a permit belongs to TABC, not the venue or private course.", hold: "none" },
  { questionId: "R02", sourceIds: ["tn-server", "tn-rules"], kind: "official-rule", editorialNote: "Successful approved training and issuance of the personal state permit are distinct.", hold: "none" },
  { questionId: "R03", sourceIds: ["tn-rules"], kind: "official-rule", editorialNote: "Rule .01 states prevention of alcohol-related death, injury, and damage as its purpose.", hold: "none" },
  { questionId: "R04", sourceIds: ["tn-server", "tn-rules"], kind: "applied-scenario", editorialNote: "Exact establishment license and operational policy must be checked locally rather than extrapolated.", hold: "none" },
  { questionId: "R05", sourceIds: ["tn-rules"], kind: "preview-workflow", editorialNote: "The distinction between attempted transmission and regulator acceptance is a software/evidence control, not a finding about an actual state API.", hold: "none" },
  { questionId: "B01", sourceIds: ["niaaa-overdose"], kind: "science", editorialNote: "NIAAA uses BAC to mean blood alcohol concentration.", hold: "none" },
  { questionId: "B02", sourceIds: ["niaaa-basics", "niaaa-metabolism"], kind: "science", editorialNote: "Food can change absorption; it never guarantees sobriety or removes ingested alcohol.", hold: "none" },
  { questionId: "B03", sourceIds: ["niaaa-overdose"], kind: "science", editorialNote: "NIAAA explains that BAC may keep rising after drinking stops.", hold: "none" },
  { questionId: "B04", sourceIds: ["niaaa-brain"], kind: "science", editorialNote: "Speech alone is insufficient evidence of unimpaired attention or judgment.", hold: "none" },
  { questionId: "B05", sourceIds: ["cdc-driving", "niaaa-overdose"], kind: "applied-scenario", editorialNote: "No quick trick, assumed hourly clearance, or drink count certifies safe driving.", hold: "none" },
  { questionId: "I01", sourceIds: ["tn-rules", "niaaa-brain"], kind: "applied-scenario", editorialNote: "Loss of coordination and slurred speech are potential observable warning signs, not diagnostic proof.", hold: "none" },
  { questionId: "I02", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "Avoid attributing an observed behavior to medical diagnosis or disability; coordinate safely with manager.", hold: "none" },
  { questionId: "I03", sourceIds: ["niaaa-meds"], kind: "science", editorialNote: "Combined sedating effects of alcohol with medicines/opioids can impair breathing.", hold: "none" },
  { questionId: "I04", sourceIds: ["niaaa-overdose"], kind: "science", editorialNote: "Unresponsiveness plus abnormal breathing warrants an immediate emergency call.", hold: "none" },
  { questionId: "I05", sourceIds: ["niaaa-meds"], kind: "applied-scenario", editorialNote: "Guest disclosure about drowsiness should guide cautious service; do not ask for diagnosis or give medicine advice.", hold: "none" },
  { questionId: "D01", sourceIds: ["tn-minors", "tn-rules"], kind: "official-rule", editorialNote: "Purchaser must be 21; staff eligibility ages are a distinct issue.", hold: "none" },
  { questionId: "D02", sourceIds: ["tn-server", "tn-age"], kind: "official-rule", editorialNote: "General permit minimum is 18; venue permitting smoking can add an age-21 requirement.", hold: "none" },
  { questionId: "D03", sourceIds: ["tn-rules", "tn-faq"], kind: "applied-scenario", editorialNote: "Valid document, photo, birth date, authenticity and person-to-ID match are draft instruction; exact accepted forms vary with applicable law and venue.", hold: "none" },
  { questionId: "D04", sourceIds: ["tn-rules", "tn-faq"], kind: "applied-scenario", editorialNote: "A phone photograph is not automatically acceptable identification; clarify lawful venue-specific electronic-ID procedure.", hold: "venue-id-policy" },
  { questionId: "D05", sourceIds: ["tn-minors", "tn-rules"], kind: "applied-scenario", editorialNote: "Age of payer alone does not eliminate risk of transfer to an unidentified underage companion.", hold: "none" },
  { questionId: "M01", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "Initial observation is a responsible-service recommendation, not an exact rule-mandated start time.", hold: "none" },
  { questionId: "M02", sourceIds: ["niaaa-basics", "niaaa-overdose"], kind: "applied-scenario", editorialNote: "Counts are not a biological guarantee; dose and prior consumption are not always known.", hold: "none" },
  { questionId: "M03", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "Rule .04 calls for coworker support and communications; handoff is a reasonable application.", hold: "none" },
  { questionId: "M04", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "A nonconfrontational response and manager involvement implement regulatory teaching themes.", hold: "none" },
  { questionId: "M05", sourceIds: ["tn-rules", "niaaa-brain"], kind: "applied-scenario", editorialNote: "The number of drinks served at one venue cannot override concerning behavior.", hold: "none" },
  { questionId: "F01", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "Model refusal is recommended wording based on rule's nonconfrontational communication requirement.", hold: "none" },
  { questionId: "F02", sourceIds: ["tn-rules"], kind: "official-rule", editorialNote: "Rule .04 expressly includes non-confrontational handling and coworker support.", hold: "none" },
  { questionId: "F03", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "Personal safety and security escalation are reasonable applications; not legal instructions to restrain a customer.", hold: "none" },
  { questionId: "F04", sourceIds: ["tn-rules", "tn-faq"], kind: "applied-scenario", editorialNote: "Refusal without acceptable proof is cautious policy guidance; do not infer that every license has identical ID obligations.", hold: "none" },
  { questionId: "F05", sourceIds: ["cdc-driving", "tn-rules"], kind: "applied-scenario", editorialNote: "Offer sober transport and manager coordination after refusal, without asserting a safe-to-drive threshold.", hold: "none" },
  { questionId: "T01", sourceIds: ["tn-programs", "tn-rules"], kind: "official-rule", editorialNote: "The Commission, not an applicant's website, approves a certified public program.", hold: "none" },
  { questionId: "T02", sourceIds: ["tn-server", "tn-faq"], kind: "official-rule", editorialNote: "Dedicated TABC server page says two years from January 2025; older FAQ still says five; hold for official reconciliation before public content.", hold: "state-source-conflict" },
  { questionId: "T03", sourceIds: ["tn-rules"], kind: "official-rule", editorialNote: "Rule .04 and .05 use at least 70 percent; approved programs can set a higher threshold.", hold: "none" },
  { questionId: "T04", sourceIds: ["tn-rules", "tn-faq"], kind: "official-rule", editorialNote: "Rule .02(7) and .04(1)(d) use different duration numbers; no FirstCert resolution should be inferred.", hold: "written-regulator-interpretation" },
  { questionId: "T05", sourceIds: ["tn-rules"], kind: "official-rule", editorialNote: "Rule .05(2) discusses scheduling a second exam within 30 days after a failed attempt.", hold: "none" },
  { questionId: "S01", sourceIds: ["tn-rules", "tn-minors"], kind: "applied-scenario", editorialNote: "Age verification and concerning impairment must be considered separately for each guest.", hold: "none" },
  { questionId: "S02", sourceIds: ["tn-rules"], kind: "applied-scenario", editorialNote: "Team handoff is a practical application of mandatory coworker communication topics.", hold: "none" },
  { questionId: "S03", sourceIds: ["niaaa-overdose"], kind: "science", editorialNote: "Unresponsive patron with suspected alcohol emergency needs 911, not coffee.", hold: "none" },
  { questionId: "S04", sourceIds: ["tn-server", "tn-rules"], kind: "preview-workflow", editorialNote: "The app's noncredit practice results do not verify attendance, identity, or state permit issuance.", hold: "none" },
  { questionId: "S05", sourceIds: ["tn-rules", "tn-programs"], kind: "preview-workflow", editorialNote: "Qualified instructors and delivery mode remain open for this proposed asynchronous model.", hold: "written-regulator-interpretation" },
];

export const PRACTICE_EVIDENCE_REVIEW_DATE = "2026-11-16";
// A hold is an editorial escalation signal, NOT an automatically established legal fault.
