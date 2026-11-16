import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import {
  coursePreviewReady,
  PREVIEW_COOKIE_NAME,
  validPreviewSession,
} from "../../lib/course/preview-auth";
import PreviewGate from "./PreviewGate";
import CoursePlayer from "./CoursePlayer";
import PreviewSignOut from "./PreviewSignOut";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Course Studio | FirstCert",
  robots: { index: false, follow: false },
};

export default async function CoursePreviewPage() {
  if (!coursePreviewReady()) notFound();
  const token = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  const unlocked = validPreviewSession(token);

  return (
    <main className="page course-page">
      <div className="container">
        <header className="brandbar">
          <Link className="brand brandlink" href="/">First<span>Cert</span></Link>
          <span className="status">Private non-credit preview</span>
        </header>
        {unlocked && <PreviewSignOut />}
        {unlocked ? <CoursePlayer /> : <PreviewGate />}
      </div>
    </main>
  );
}
