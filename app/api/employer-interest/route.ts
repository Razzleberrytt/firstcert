import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const REASONS = [
  "Published reporting schedule",
  "Provider transmission evidence",
  "Employer training visibility",
  "Other",
] as const;
const INTENTS = [
  "Would consider after approval",
  "Would discuss pilot after approval",
  "Unlikely at this price",
  "Not sure",
] as const;
const DELAYS = ["Yes", "No", "Unsure"] as const;
type Payload = Record<string, unknown>;

function reply(message: string, status: number) {
  return NextResponse.json({ message }, { status, headers: { "Cache-Control": "no-store" } });
}

function shortText(value: unknown, max: number) {
  return typeof value === "string" && value.trim().length <= max
    ? value.trim()
    : null;
}

function oneOf<T extends readonly string[]>(input: unknown, choices: T): input is T[number] {
  return typeof input === "string" && (choices as readonly string[]).includes(input);
}

function config() {
  const enabled = process.env.FIRSTCERT_FORM_ENABLED === "true";
  const token = process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN;
  const baseId = process.env.AIRTABLE_BASE_ID;
  const tableId = process.env.AIRTABLE_TABLE_ID;
  const contact = process.env.FIRSTCERT_PRIVACY_CONTACT_EMAIL;
  if (!enabled || !token || !baseId || !tableId || !contact) return null;
  if (!/^app[A-Za-z0-9]{14}$/.test(baseId) || !/^tbl[A-Za-z0-9]{14}$/.test(tableId)) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)) return null;
  return { token, baseId, tableId };
}

export async function POST(request: NextRequest) {
  const cfg = config();
  if (!cfg) return reply("Employer interest submissions are not available yet.", 503);

  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) return reply("Submission origin is not allowed.", 403);
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reply("Expected JSON.", 415);
  }
  const advertisedSize = Number(request.headers.get("content-length") ?? 0);
  if (advertisedSize > 8192) return reply("Submission is too large.", 413);

  let payload: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 8192) return reply("Submission is too large.", 413);
    payload = JSON.parse(raw);
  } catch {
    return reply("Invalid submission.", 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return reply("Invalid submission.", 400);
  }
  const form = payload as Payload;

  const businessName = shortText(form.businessName, 180);
  const contactName = shortText(form.contactName, 160);
  const workEmail = shortText(form.workEmail, 180);
  const otherReason = shortText(form.otherReason, 240);
  const seatCount = form.seatCount;
  const reasonValues = form.reasons;
  const consent = form.consent === true;
  const followUp = form.followUp === true;
  const honey = shortText(form.website, 180);
  const startedAt = form.startedAt;
  const submissionId = form.submissionId;

  if (!businessName || contactName === null || workEmail === null || otherReason === null || honey === null) {
    return reply("Please check the text fields.", 400);
  }
  if (honey.length > 0) return reply("Invalid submission.", 400);
  if (typeof startedAt !== "number" || !Number.isFinite(startedAt) ||
      Date.now() - startedAt < 2000 || Date.now() - startedAt > 60 * 60 * 1000) {
    return reply("Please reload the form and try again.", 400);
  }
  if (typeof submissionId !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(submissionId)) {
    return reply("Please reload the form and try again.", 400);
  }
  if (typeof seatCount !== "number" || !Number.isInteger(seatCount) || seatCount < 1 || seatCount > 10000) {
    return reply("Enter an estimated seat count between 1 and 10,000.", 400);
  }
  if (!Array.isArray(reasonValues) || reasonValues.length > 4 ||
      !reasonValues.every((item: unknown) => oneOf(item, REASONS)) ||
      new Set(reasonValues).size !== reasonValues.length) {
    return reply("Please select valid reasons.", 400);
  }
  if (!oneOf(form.intent, INTENTS) || !oneOf(form.delayExperience, DELAYS)) {
    return reply("Please choose a valid response.", 400);
  }
  if (!consent) return reply("Consent to store this research response is required.", 400);
  if (followUp && !workEmail) return reply("An email is required for follow-up.", 400);
  if (workEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(workEmail)) {
    return reply("Please enter a valid work email.", 400);
  }

  const fields = {
    "Submission ID": submissionId,
    "Business Name": businessName,
    "Contact Name": contactName || "",
    "Work Email": workEmail || "",
    "Expected Seats (12 months)": seatCount,
    "Reasons for Premium": reasonValues as string[],
    "Other Reason": otherReason || "",
    "Training Delay Experience": form.delayExperience,
    "Conditional Purchase Intent": form.intent,
    "Follow-up Permission": followUp,
    "Evidence Stage": "Interest form",
    "Submitted At": new Date().toISOString(),
  };

  try {
    const upstream = await fetch(
      `https://api.airtable.com/v0/${cfg.baseId}/${cfg.tableId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${cfg.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          records: [{ fields }],
          performUpsert: { fieldsToMergeOn: ["Submission ID"] },
        }),
        signal: AbortSignal.timeout(10000),
        cache: "no-store",
      },
    );
    if (!upstream.ok) return reply("We could not save your response. Please try again.", 502);
    const result: unknown = await upstream.json();
    if (!result || typeof result !== "object" || !("records" in result) ||
        !Array.isArray(result.records) || typeof result.records[0]?.id !== "string" ||
        result.records[0]?.fields?.["Submission ID"] !== submissionId) {
      return reply("We could not confirm your response was saved.", 502);
    }
    return reply("Thanks. Your research response has been saved.", 201);
  } catch {
    return reply("The feedback service is temporarily unavailable. Please try again.", 502);
  }
}
