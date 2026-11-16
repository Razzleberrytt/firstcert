/**
 * Fictional visual/document-verification exercises for internal teaching only.
 * These are not Tennessee-approved ID examples, authentic document templates,
 * legal advice, or evidence of any person's identity or age.
 *
 * Scenario date is intentionally fixed so arithmetic is reproducible.
 * Actual acceptable-document formats and legal policies require TABC review.
 */
export const ID_LAB_DATE = "2026-11-15";
export const ID_LAB_VERSION = "2026-11-15-v1";

export type FictionalCard = {
  presentation: string;
  holder: string;
  birthDate: string;
  expirationDate: string;
  visualNote: string;
};

export type IdPracticeCase = {
  id: string;
  title: string;
  type: string;
  doc: FictionalCard | null;
  scene: string;
  choices: readonly [string, string, string];
  preferred: 0 | 1 | 2;
  feedback: readonly [string, string, string];
  takeaway: string;
};

export const ID_PRACTICE_CASES: readonly IdPracticeCase[] = [
  {
    "id": "DOB-21-TODAY",
    "title": "Twenty-first birthday today",
    "type": "age-calculation",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "TAYLOR SAMPLE",
      "birthDate": "2005-11-15",
      "expirationDate": "2028-08-31",
      "visualNote": "Presented person and sample portrait descriptor are consistent"
    },
    "scene": "On the fictional exercise date of November 15, 2026, the guest says today is their twenty-first birthday. No other concerning behavior is reported.",
    "choices": [
      "A birthday today is enough; serve without examining the actual document.",
      "Calculate age from the full date, inspect whether this is an acceptable genuine ID for this guest, and assess service normally.",
      "Automatically reject everyone whose birth year is 2005."
    ],
    "preferred": 1,
    "feedback": [
      "A spoken birthday alone does not establish a valid acceptable document or identity match.",
      "The guest turns 21 on the scenario date. That clears only the age arithmetic, not document authenticity, policy, or impairment checks.",
      "Birth year alone ignores month and day. The exact birthdate determines whether someone has reached 21."
    ],
    "takeaway": "Check year, month, and day. Reaching 21 is necessary, but never the only service criterion."
  },
  {
    "id": "DOB-21-TOMORROW",
    "title": "One day too early",
    "type": "age-calculation",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "ALEX SAMPLE",
      "birthDate": "2005-11-16",
      "expirationDate": "2028-04-30",
      "visualNote": "No visual discrepancy is apparent in this fictional card"
    },
    "scene": "The guest claims that turning twenty-one tomorrow is practically the same as being twenty-one today.",
    "choices": [
      "Decline alcohol service because the guest is still 20 on the scenario date.",
      "Make a one-day exception because the guest looks mature.",
      "Ask the guest to promise not to drive before serving."
    ],
    "preferred": 0,
    "feedback": [
      "On November 15, 2026, a November 16, 2005 birthdate is one day short of 21. Decline alcohol service.",
      "A mature appearance cannot substitute for satisfying the legal age requirement.",
      "Driving intent does not waive minimum-purchase-age requirements."
    ],
    "takeaway": "A one-day age discrepancy matters. Never round up a person's age."
  },
  {
    "id": "DOB-2006",
    "title": "Confident underage guest",
    "type": "age-calculation",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "MORGAN SAMPLE",
      "birthDate": "2006-05-30",
      "expirationDate": "2029-05-30",
      "visualNote": "Clear fictional printed data and apparently matching presenter"
    },
    "scene": "The guest confidently insists they have purchased alcohol at several other venues and demands service.",
    "choices": [
      "Treat their past purchases as proof they are old enough.",
      "Serve if a friend at the table confirms their age.",
      "Decline alcohol service because the sample birthdate is below 21."
    ],
    "preferred": 2,
    "feedback": [
      "Other venues' past decisions are not proof of legal eligibility or acceptable identification at this venue.",
      "A friend's assurance does not change the actual birthdate.",
      "The fictional customer is 20 on November 15, 2026, and must not be served alcohol."
    ],
    "takeaway": "An otherwise plausible document cannot make an underage birthdate eligible."
  },
  {
    "id": "EXPIRED-01",
    "title": "Outdated sample identification",
    "type": "expiration",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "SAM RIVERA SAMPLE",
      "birthDate": "1998-07-12",
      "expirationDate": "2026-09-30",
      "visualNote": "Fictional card appearance is otherwise unremarkable"
    },
    "scene": "The guest is over 21. The printed sample card expired weeks before the exercise date, but the guest asks staff to make an exception.",
    "choices": [
      "Pause verification and follow the actual acceptable-document policy with management; do not treat the expired card as automatically sufficient.",
      "Serve because the birthdate indicates the guest is an adult.",
      "Confiscate the document and accuse the guest of using a fake ID."
    ],
    "preferred": 0,
    "feedback": [
      "The expired date is a document-validity problem even though the age arithmetic is satisfied. Apply current policy without improvising.",
      "Age eligibility alone does not establish that the offered document is acceptable.",
      "Avoid unsupported fraud accusations or seizures; involve management and follow lawful policy."
    ],
    "takeaway": "Inspect expiration separately from birthdate, and consult verified current policy for acceptable documents."
  },
  {
    "id": "PHOTO-ONLY",
    "title": "Phone image instead of document",
    "type": "document-format",
    "doc": {
      "presentation": "Phone screenshot of a fictional card",
      "holder": "JAMIE SAMPLE",
      "birthDate": "1999-12-14",
      "expirationDate": "2029-11-30",
      "visualNote": "Only a screen image is available; no original physical document is presented"
    },
    "scene": "The guest holds up a sharp photograph and says it is clearer than any physical identification.",
    "choices": [
      "Treat any phone photo as an accepted state-issued ID.",
      "Insist every possible digital credential is illegal everywhere.",
      "Do not assume a screenshot is acceptable; ask management to verify current Tennessee and house policy and decline service if acceptable evidence is unavailable."
    ],
    "preferred": 2,
    "feedback": [
      "An ordinary image is not automatically an acceptable credential.",
      "Digital-credential rules vary; blanket claims without verifying current rules are unsafe.",
      "Distinguish an ordinary screenshot from an authorized credential under applicable rules. Never invent an exception."
    ],
    "takeaway": "A phone image and a lawfully recognized digital credential may be different. Verify applicable policy."
  },
  {
    "id": "PHOTO-MISMATCH",
    "title": "Presenter and photo disagree",
    "type": "identity-match",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "CASEY SAMPLE",
      "birthDate": "1994-06-08",
      "expirationDate": "2028-01-31",
      "visualNote": "The fictional portrait description does not resemble the presenter in several obvious non-sensitive ways"
    },
    "scene": "A guest presents a card that appears to show an adult, but the person presenting it does not match the portrait.",
    "choices": [
      "Check only the birthdate because the card is unexpired.",
      "Pause the sale and follow a neutral identity-verification/refusal and manager-support process.",
      "Ask the cardholder's friend whether the image is close enough."
    ],
    "preferred": 1,
    "feedback": [
      "An adult birthdate on someone else's document does not establish the presenter's identity.",
      "A mismatch warrants careful review and appropriate refusal/escalation without personal accusations.",
      "Companion assurance cannot resolve an obvious identity discrepancy."
    ],
    "takeaway": "An ID must be assessed for the presenter, not just an adult birthdate."
  },
  {
    "id": "ALTERED-PRINT",
    "title": "Suspicious date alteration",
    "type": "tampering",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "DREW SAMPLE",
      "birthDate": "1997-04-12",
      "expirationDate": "2028-12-31",
      "visualNote": "The printed birthdate has uneven alignment and visibly inconsistent type in this synthetic example"
    },
    "scene": "The guest says the odd lettering is just a manufacturing mistake and asks for quick service.",
    "choices": [
      "Record the observable irregularity and involve management; don't automatically accept or accuse.",
      "Approve it because the printed date is over 21.",
      "Physically restrain the guest until law enforcement arrives."
    ],
    "preferred": 0,
    "feedback": [
      "Describe observed document inconsistencies, follow verification policy and involve management without diagnosing motive.",
      "A plausibly adult date is not sufficient when the document raises authenticity concerns.",
      "Ordinary servers should not make physical restraint a routine part of an ID check."
    ],
    "takeaway": "Document irregularities are escalation cues, not proof that the guest committed a crime."
  },
  {
    "id": "COMPANION-AGE",
    "title": "Adult buyer, unknown recipient",
    "type": "third-party",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "QUINN SAMPLE",
      "birthDate": "1995-02-22",
      "expirationDate": "2029-07-31",
      "visualNote": "The sample card belongs to the adult buyer, not the intended second recipient"
    },
    "scene": "An adult purchaser passes an alcoholic drink toward a companion whose age has not been established.",
    "choices": [
      "Assume the companion is eligible because the person who paid is 31.",
      "Stop or prevent the transfer, seek the recipient's acceptable age evidence and involve management as needed.",
      "Let the purchaser take responsibility and ignore who consumes the alcohol."
    ],
    "preferred": 1,
    "feedback": [
      "One buyer's documentation cannot establish a different person's age.",
      "Third-party service decisions concern the intended recipients, not just the payer.",
      "Delegating the responsibility to a purchaser does not remove staff's safety obligations."
    ],
    "takeaway": "Know who will actually receive the drink; separate the buyer's eligibility from another recipient."
  },
  {
    "id": "IMPAIRMENT",
    "title": "Valid age but visible impairment",
    "type": "impairment",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "RILEY SAMPLE",
      "birthDate": "1992-01-18",
      "expirationDate": "2030-01-31",
      "visualNote": "The fictional card appears consistent and unexpired"
    },
    "scene": "The card indicates an adult, but the guest has repeatedly dropped items and shows markedly slowed responses.",
    "choices": [
      "Sell more alcohol because the age check passed.",
      "Use the person's age to estimate a guaranteed safe drink limit.",
      "Pause further alcohol service, describe observed behavior to management, and consider safe alternatives."
    ],
    "preferred": 2,
    "feedback": [
      "Age eligibility alone does not establish fitness for another alcoholic beverage.",
      "No reliable safe-service limit follows from the person's age or from a printed birthdate alone.",
      "Service decisions must separately consider possible impairment and involve appropriate support."
    ],
    "takeaway": "Age verification and intoxication assessment are independent safety checks."
  },
  {
    "id": "NO-DOC",
    "title": "No identification to inspect",
    "type": "missing-document",
    "doc": null,
    "scene": "A guest is unable to provide identification and says everyone in the neighborhood knows their age. You cannot establish eligibility under workplace policy.",
    "choices": [
      "Pause or decline alcohol service until age eligibility can be verified under actual policy.",
      "Use a staff member's opinion about appearance as a guaranteed age check.",
      "Serve because a parent at the table consents."
    ],
    "preferred": 0,
    "feedback": [
      "Do not guess age or make policy exceptions; use lawful verification procedure and nonalcoholic alternatives.",
      "Appearance and familiarity are not conclusive proof of lawful age.",
      "Another person's consent does not replace applicable age rules."
    ],
    "takeaway": "When required eligibility evidence is unavailable, avoid service rather than improvising documentation."
  },
  {
    "id": "DATE-EDGE",
    "title": "Card expires tomorrow",
    "type": "expiration",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "PARKER SAMPLE",
      "birthDate": "2002-02-14",
      "expirationDate": "2026-11-16",
      "visualNote": "Nothing else appears irregular in this exercise"
    },
    "scene": "A manager asks whether an expiration date that falls tomorrow has already passed today.",
    "choices": [
      "Ignore expiration dates whenever a guest is above 21.",
      "Note that the printed date has not passed on the scenario date, then complete normal authenticity, eligibility and policy checks.",
      "Reject it solely because the calendar month matches the expiration month."
    ],
    "preferred": 1,
    "feedback": [
      "Age and expiration are separate checks; neither should be ignored.",
      "The exercise date is November 15 and the expiration is November 16. Still verify the actual legal/policy rules for accepted documents.",
      "A date must be compared precisely, not inferred from month alone."
    ],
    "takeaway": "Read the full expiration date and compare it with the scenario date before applying policy."
  },
  {
    "id": "HANDOFF",
    "title": "Another server reported an ID concern",
    "type": "team-handoff",
    "doc": {
      "presentation": "Original physical mock card",
      "holder": "SKYLER SAMPLE",
      "birthDate": "2000-03-17",
      "expirationDate": "2028-08-30",
      "visualNote": "The document itself is fictional and its printed information alone does not resolve the handoff concern"
    },
    "scene": "A first server previously reported a possible portrait mismatch and paused the sale. The guest then orders from another station.",
    "choices": [
      "Treat the new station as a clean slate and ignore the earlier concern.",
      "Tell the guest the first server was probably wrong and serve without checking.",
      "Discreetly confirm the prior observation, involve the manager and preserve a consistent verification/refusal decision."
    ],
    "preferred": 2,
    "feedback": [
      "An unresolved identity concern remains relevant after the guest moves stations.",
      "Don't dismiss a colleague's concern or make an unverified accusation.",
      "A clear, factual handoff helps prevent unsafe service and supports consistent guest treatment."
    ],
    "takeaway": "Identity concerns and refusal decisions should be communicated between stations."
  }
];

function dateParts(date: string): [number,number,number] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Expected YYYY-MM-DD");
  const [y,m,d] = date.split("-").map(Number);
  const valid = new Date(Date.UTC(y,m-1,d));
  if (valid.getUTCFullYear() !== y || valid.getUTCMonth() !== m-1 || valid.getUTCDate() !== d) {
    throw new Error("Invalid calendar date");
  }
  return [y,m,d];
}

export function ageOnDate(birth: string,asOf: string): number {
  const [by,bm,bd]=dateParts(birth);
  const [y,m,d]=dateParts(asOf);
  if (Date.UTC(y,m-1,d)<Date.UTC(by,bm-1,bd)) throw new Error("Birthdate is after date");
  return y-by-(m<bm || (m===bm && d<bd) ? 1 : 0);
}

export function expiredBeforeDate(expiry: string,asOf: string): boolean {
  const [ey,em,ed]=dateParts(expiry);
  const [y,m,d]=dateParts(asOf);
  return Date.UTC(ey,em-1,ed)<Date.UTC(y,m-1,d);
}

export function gradeIdPracticeChoice(item: IdPracticeCase,choiceIndex: number) {
  if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= item.choices.length) {
    throw new Error("Invalid practice choice");
  }
  return {
    correct: choiceIndex === item.preferred,
    selectedFeedback: item.feedback[choiceIndex],
    preferredResponse: item.choices[item.preferred],
    takeaway: item.takeaway,
    noOfficialCredit: true as const,
  };
}
