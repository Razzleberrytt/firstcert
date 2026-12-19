import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { COURSE_LESSONS, COURSE_VERSION } from "../../../lib/course/curriculum";
import { LEARNER_WORKBOOK_REFLECTION } from "../../../lib/course/learner-workbook-prompts";
import { coursePreviewReady, PREVIEW_COOKIE_NAME, validPreviewSession } from "../../../lib/course/preview-auth";
import PrintWorkbookButton from "../manual/PrintWorkbookButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Learner Workbook Draft | FirstCert",
  robots: { index: false, follow: false },
};

export default async function LearnerHandoutPage() {
  if (!coursePreviewReady()) notFound();
  const token = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!validPreviewSession(token)) notFound();

  return (
    <main className="page course-manual">
      <div className="container">
        <nav className="course-manual-toolbar" aria-label="Workbook actions">
          <Link href="/course-preview">← Back to course studio</Link>
          <Link href="/course-preview/manual">Open instructor draft manual</Link>
          <PrintWorkbookButton />
        </nav>

        <header className="course-manual-cover">
          <p className="eyebrow">FirstCert · Private learner-material draft</p>
          <h1>Tennessee Responsible Alcohol Service</h1>
          <p className="lead">Learner workbook · {COURSE_LESSONS.length} draft modules</p>
          <div className="course-warning">
            <strong>NOT TABC APPROVED. NON-CREDIT DRAFT.</strong>
            This private workbook is for editorial review only. It is not approved training,
            proof of attendance, an examination, a completion certificate, or a state permit.
            Module timing has not been measured or approved. Do not enter real patron or learner
            personal information in these notes.
          </div>
          <p><strong>Draft version:</strong> {COURSE_VERSION}</p>
        </header>

        <section className="manual-intro">
          <h2>How to use this draft</h2>
          <p>Read each module and use the writing space to record questions, practical observations, or wording that needs review. Discuss the situation prompt with a reviewer or instructor. This workbook does not record attendance or verify that instruction occurred.</p>
          <p>Statements about Tennessee requirements remain subject to current official sources and Commission review. A proposed course, practice score, or completed workbook does not grant state credit.</p>
          <h2>Contents</h2>
          <ol>{COURSE_LESSONS.map((lesson, index) =>
            <li key={lesson.id}><a href={"#handout-" + lesson.id}>{index + 1}. {lesson.title}</a></li>)}</ol>
        </section>

        {COURSE_LESSONS.map((lesson, index) => (
          <article className="manual-lesson" id={"handout-" + lesson.id} key={lesson.id}>
            <p className="eyebrow">Module {index + 1} · Private draft</p>
            <h2>{lesson.title}</h2>
            <p><strong>Learning objective:</strong> {lesson.objective}</p>
            {lesson.sections.map((section) => (
              <section className="manual-article-section" key={section.heading}>
                <h3>{section.heading}</h3>
                <p>{section.body}</p>
              </section>
            ))}
            <section className="handout-reflections" aria-labelledby={"reflection-" + lesson.id}>
              <h3 id={"reflection-" + lesson.id}>Reflect and apply · not graded</h3>
              <p>Use these prompts to check your understanding. Your responses stay on this printed or local copy; the preview does not collect them.</p>
              {LEARNER_WORKBOOK_REFLECTION[lesson.id]?.map((prompt, promptIndex) => (
                <section className="handout-reflection" key={promptIndex}>
                  <h4>{promptIndex + 1}. {prompt}</h4>
                  <div className="handout-notes" role="group" aria-label={"Response notes " + (promptIndex + 1) + " for " + lesson.title} />
                </section>
              ))}
            </section>
            <section className="course-exercise">
              <h3>Think through this situation</h3>
              <p>{lesson.exercise.prompt}</p>
              <p><strong>Your notes</strong></p>
              <div className="handout-notes" role="group" aria-label={"Scenario notes for " + lesson.title} />
            </section>
            <section className="manual-article-section">
              <h3>Sources for editorial review</h3>
              <ul>{lesson.sources.map((source) => (
                <li key={source}><a href={source} target="_blank" rel="noreferrer">{new URL(source).hostname}</a></li>
              ))}</ul>
            </section>
          </article>
        ))}

        <footer className="manual-intro">
          <p>End of private, non-credit learner-material draft. For source notes and reviewer answer keys, return to the protected instructor manual.</p>
          <Link href="/course-preview/manual">Open instructor draft manual</Link>
        </footer>
      </div>
    </main>
  );
}
