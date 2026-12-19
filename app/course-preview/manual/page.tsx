import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { COURSE_LESSONS, COURSE_VERSION, TOTAL_PLANNED_MINUTES } from "../../../lib/course/curriculum";
import { INSTRUCTOR_AGENDA, TOTAL_AGENDA_MINUTES } from "../../../lib/course/instructor-agenda";
import { PRACTICE_QUESTIONS } from "../../../lib/course/practice-exam";
import { LESSON_CHECKS } from "../../../lib/course/lesson-checks";
import { FACILITATOR_GUIDES } from "../../../lib/course/facilitator-guides";
import { COMPETENCY_PROBES } from "../../../lib/course/competency-probes";
import { ID_PRACTICE_CASES, ID_LAB_DATE, ageOnDate, expiredBeforeDate } from "../../../lib/course/id-practice";
import { coursePreviewReady, PREVIEW_COOKIE_NAME, validPreviewSession } from "../../../lib/course/preview-auth";
import PrintWorkbookButton from "./PrintWorkbookButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Instructor Draft Manual | FirstCert",
  robots: { index: false, follow: false },
};

export default async function InstructorManualPage() {
  if (!coursePreviewReady()) notFound();
  const token = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!validPreviewSession(token)) notFound();

  return (
    <main className="page course-manual">
      <div className="container">
        <div className="course-manual-toolbar">
          <Link href="/course-preview">← Back to course studio</Link>
          <Link href="/course-preview/audit">Open editorial audit</Link>
          <Link href="/course-preview/rehearsal">Rehearse the agenda</Link>
          <Link href="/course-preview/handout">Open learner workbook</Link>
          <PrintWorkbookButton />
        </div>
        <header className="course-manual-cover">
          <p className="eyebrow">FirstCert · Private instructional draft</p>
          <h1>Tennessee Responsible Alcohol Service</h1>
          <p className="lead">Reviewer manual, lesson outlines, discussion exercises and practice answer key.</p>
          <p><strong>Version:</strong> {COURSE_VERSION} · <strong>Planned:</strong> {TOTAL_PLANNED_MINUTES} minutes in {COURSE_LESSONS.length} modules · <strong>Draft agenda:</strong> {TOTAL_AGENDA_MINUTES} minutes</p>
          <div className="course-warning">
            <strong>NOT TABC APPROVED. NON-CREDIT DRAFT.</strong>
            This manual is an editorial prototype for review and is not a training completion,
            official examination, permit, certificate, or approved learning experience.
            Planned agenda minutes are not documented attendance. A published five-hour versus 3½-hour rule discrepancy
            and online instructor requirements still need written Tennessee Alcoholic Beverage Commission clarification.
          </div>
        </header>

        <section className="manual-intro">
          <h2>Editorial instructions</h2>
          <p>Review every legal statement against the latest authoritative source; obtain an approved training program and instructor before delivering a credit-bearing session. For the draft, model each agenda segment with explanation, discussion, scenario practice and debrief, but do not imply actual instruction was delivered. Offer accessibility accommodations and do not collect real student or patron information in this preview.</p>
          <p>Do not display any TABC approval statement before actual certification. The printed materials required under Tennessee regulations will need official approval and the correct certification cover statement <em>only then</em>. This version contains no false endorsement.</p>
          <h2>Contents</h2>
          <ol>{COURSE_LESSONS.map((lesson, index) =>
            <li key={lesson.id}><a href={"#lesson-" + lesson.id}>{index + 1}. {lesson.title} — {lesson.plannedMinutes} planned minutes</a></li>)}
            <li><a href="#manual-skills">14 noncredit competency rehearsals</a></li>
            <li><a href="#manual-questions">Practice questions and reviewer answer key</a></li>
            <li><a href="#manual-idlab">Fictional ID practice scenario key</a></li>
          </ol>
        </section>

        {COURSE_LESSONS.map((lesson, index) => {
          const agenda = INSTRUCTOR_AGENDA.find((a) => a.lessonId === lesson.id);
          const checkpoint = LESSON_CHECKS.find((check) => check.lessonId === lesson.id);
          const guide = FACILITATOR_GUIDES.find((item) => item.lessonId === lesson.id);
          return (
            <article className="manual-lesson" id={"lesson-" + lesson.id} key={lesson.id}>
              <p className="eyebrow">Lesson {index + 1} · {lesson.plannedMinutes} planned minutes</p>
              <h2>{lesson.title}</h2>
              <p><strong>Learning objective:</strong> {lesson.objective}</p>

              <h3>Instructor run-of-show (draft)</h3>
              <table className="manual-agenda">
                <thead><tr><th>Min</th><th>Teaching segment</th><th>Instructor & learner activity</th></tr></thead>
                <tbody>{agenda?.segments.map((segment, i) =>
                  <tr key={i}><td>{segment.minutes}</td><td><strong>{segment.title}</strong><span>{segment.mode}</span></td>
                    <td><p><strong>Instructor:</strong> {segment.instructorActions}</p><p><strong>Learner:</strong> {segment.learnerActions}</p></td></tr>)}</tbody>
              </table>

              <h3>Instructional content</h3>
              {lesson.sections.map((section) =>
                <section className="manual-article-section" key={section.heading}>
                  <h4>{section.heading}</h4><p>{section.body}</p>
                </section>)}

              <div className="course-exercise">
                <h3>Applied scenario & discussion key</h3>
                <p><strong>Prompt:</strong> {lesson.exercise.prompt}</p>
                <p><strong>Suggested response:</strong> {lesson.exercise.modelResponse}</p>
              </div>

              <section className="manual-article-section facilitator-print-guide">
                <h3>Facilitator practice workbook</h3>
                <p><strong>Opening prompt:</strong> {guide?.warmup}</p>
                <h4>Guided demonstration: {guide?.demonstration.title}</h4>
                <p>{guide?.demonstration.setup}</p>
                <ol>{guide?.demonstration.steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
                <p><strong>Debrief:</strong> {guide?.demonstration.debrief}</p>
                <h4>Two workplace role-plays</h4>
                {guide?.roleplays.map((roleplay, i) => (
                  <div className="manual-roleplay" key={roleplay.title}>
                    <h4>{i + 1}. {roleplay.title}</h4>
                    <p><strong>Roles:</strong> {roleplay.roles.join(" and ")}</p>
                    <p><strong>Setup:</strong> {roleplay.scene}</p>
                    <p><strong>Opening line:</strong> {roleplay.opening}</p>
                    <p><strong>Escalation:</strong> {roleplay.escalation}</p>
                    <p><strong>Facilitator response:</strong> {roleplay.modelResponse}</p>
                    <strong>Debrief questions</strong>
                    <ol>{roleplay.debriefQuestions.map((q, j) => <li key={j}>{q}</li>)}</ol>
                  </div>
                ))}
                <h4>Correct three misunderstandings</h4>
                <ol>{guide?.misconceptions.map((myth, i) => (
                  <li key={i}>
                    <strong>Claim:</strong> {myth.claim}
                    <p><strong>Correction:</strong> {myth.correction}</p>
                  </li>
                ))}</ol>
              </section>

              <section className="manual-article-section">
                <h3>Formative lesson questions (reviewer key)</h3>
                <p>Three original noncredit checks for teaching feedback. Not evidence of attendance or an approved exam.</p>
                <ol>{checkpoint?.questions.map((question) =>
                  <li key={question.id}>
                    <p><strong>{question.prompt}</strong></p>
                    <ol type="A">{question.options.map((option, i) =>
                      <li key={i}>{option}</li>)}</ol>
                    <p><strong>Preferred response: {String.fromCharCode(65 + question.correctIndex)}.</strong> {question.explanation}</p>
                  </li>)}</ol>
              </section>

              <h3>Reviewer sources</h3>
              <ul>{lesson.sources.map((url) =>
                <li key={url}><a href={url}>{url}</a></li>)}</ul>
            </article>
          );
        })}

        <section className="manual-lesson" id="manual-skills">
          <p className="eyebrow">Private facilitator evaluation aid</p>
          <h2>14 observable skill rehearsals</h2>
          <p>These original prompts ask a reviewer to practice a service decision aloud or
            in a role-play. Use the three listed observations for coaching and identify
            missing lesson instruction. A facilitator must not interpret the list as a
            validated passing rubric, a supervised class, or an official competency assessment.</p>
          <p><strong>Editorial gap:</strong> some topics have only one or no matching multiple-choice
            items. A written quiz link is not proof of the ability to act safely in a real
            service situation. Keep this rehearsal fictional and do not record real students.</p>
          <ol>{COMPETENCY_PROBES.map(probe =>
            <li key={probe.topicId}>
              <h3>{probe.observableSkill}</h3>
              <p><strong>Role-play prompt:</strong> {probe.reviewerPrompt}</p>
              <p><strong>Three coaching observations:</strong></p>
              <ol>{probe.rubric.map(line => <li key={line}>{line}</li>)}</ol>
              <p className="fine-print">Related noncredit quiz items:
                {" "}{probe.practiceQuestionIds.length ?
                  probe.practiceQuestionIds.join(", ") : "None — assessment coverage gap"}.
                These are reviewer associations only, not validated assessment criteria.</p>
            </li>)}</ol>
        </section>

        <section className="manual-lesson" id="manual-questions">
          <p className="eyebrow">Reviewer-only practice bank</p>
          <h2>40 practice questions & answer key</h2>
          <p>Questions below are intentionally available to the reviewer and are <strong>not</strong> a qualifying, secure or proctored exam. The 70% score is only a demonstration threshold.</p>
          <ol className="manual-questions">{PRACTICE_QUESTIONS.map((q) =>
            <li key={q.id}>
              <strong>{q.prompt}</strong>
              <ol type="A">{q.options.map((option, i) => <li key={i}>{option}</li>)}</ol>
              <p><strong>Reviewer key: {String.fromCharCode(65 + q.correctIndex)}.</strong> {q.explanation}</p>
            </li>)}</ol>
        </section>

        <section className="manual-lesson" id="manual-idlab">
          <p className="eyebrow">Fictional ID practice — instructor key</p>
          <h2>12 identification and service-safety decisions</h2>
          <p><strong>TRAINING ONLY — NOT GOVERNMENT ID.</strong> These examples are synthetic,
            not actual or legally recognized document templates. They do not establish which
            forms of identification Tennessee currently accepts. Exercise date: {ID_LAB_DATE}.
            Validate all real document policies with the appropriate authority.</p>
          <ol className="manual-questions">{ID_PRACTICE_CASES.map((item) => (
            <li key={item.id}>
              <h3>{item.title}</h3>
              {item.doc ? (
                <p><strong>Fictional printed dates:</strong> DOB {item.doc.birthDate}
                  {" "}(age arithmetic {ageOnDate(item.doc.birthDate, ID_LAB_DATE)}),
                  expiry {item.doc.expirationDate}
                  {" "}({expiredBeforeDate(item.doc.expirationDate, ID_LAB_DATE) ?
                    "before exercise date" : "not yet passed"}).
                  <strong> Observation:</strong> {item.doc.visualNote}</p>
              ) : <p>There is no ID to examine in this scenario.</p>}
              <p><strong>Scenario:</strong> {item.scene}</p>
              <ol type="A">{item.choices.map((choice, index) =>
                <li key={index}>{choice}</li>)}</ol>
              <p><strong>Preferred action: {String.fromCharCode(65+item.preferred)}.</strong>
                {" "}{item.choices[item.preferred]}</p>
              <p><strong>Why:</strong> {item.feedback[item.preferred]}</p>
              <p><strong>Teaching takeaway:</strong> {item.takeaway}</p>
            </li>
          ))}</ol>
        </section>

        <footer>
          FirstCert · Confidential instructor draft · {COURSE_VERSION} · No state training credit,
          exam, permit, roster transmission, or certificate. Review required before actual instruction.
        </footer>
      </div>
    </main>
  );
}
