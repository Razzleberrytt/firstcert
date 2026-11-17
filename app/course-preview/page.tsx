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
import { PRACTICE_QUESTIONS } from "../../lib/course/practice-exam";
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
  // Explicitly serialize only prompts and choices, NEVER the grading answer key.
  const questions = unlocked ? PRACTICE_QUESTIONS.map(({ id, lessonId, prompt, options }) =>
    ({ id, lessonId, prompt, options })) : [];

  return (
    <main className="page course-page">
      <div className="container">
        <header className="brandbar">
          <Link className="brand brandlink" href="/">First<span>Cert</span></Link>
          <span className="status">Private non-credit preview</span>
        </header>
        {unlocked && <PreviewSignOut />}
        {unlocked ? <CoursePlayer questions={questions} /> : <PreviewGate />}
      </div>
    </main>
  );
}
