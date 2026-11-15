import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { coursePreviewReady, PREVIEW_COOKIE_NAME, validPreviewSession } from "../../../lib/course/preview-auth";
import DecisionLab from "./DecisionLab";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Decision Lab | FirstCert",
  robots: { index: false, follow: false },
};

export default async function DecisionLabPage() {
  if (!coursePreviewReady()) notFound();
  const token = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!validPreviewSession(token)) notFound();
  return (
    <main className="page course-page">
      <div className="container">
        <header className="brandbar">
          <Link className="brand brandlink" href="/">First<span>Cert</span></Link>
          <span className="status">Reviewer-only · No training credit</span>
        </header>
        <DecisionLab />
      </div>
    </main>
  );
}
