import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { coursePreviewReady, PREVIEW_COOKIE_NAME, validPreviewSession } from "../../../lib/course/preview-auth";
import ShiftSimulation from "./ShiftSimulation";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Private Shift Simulation | FirstCert", robots: { index: false, follow: false } };

export default async function ShiftPage() {
  if (!coursePreviewReady()) notFound();
  const token = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!validPreviewSession(token)) notFound();
  return <main className="page course-page"><div className="container"><ShiftSimulation /></div></main>;
}
