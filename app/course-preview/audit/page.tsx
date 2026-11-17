import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { coursePreviewReady, PREVIEW_COOKIE_NAME, validPreviewSession } from "../../../lib/course/preview-auth";
import { courseEditorialAudit } from "../../../lib/course/editorial-audit";
import EditorialReviewWorksheet from "./EditorialReviewWorksheet";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Private Curriculum Audit | FirstCert",
  robots: { index: false, follow: false },
};

export default async function CourseEditorialAuditPage() {
  if (!coursePreviewReady()) notFound();
  const token = (await cookies()).get(PREVIEW_COOKIE_NAME)?.value;
  if (!validPreviewSession(token)) notFound();

  const audit = courseEditorialAudit();
  return (
    <main className="page course-page editorial-audit">
      <div className="container">
        <header className="brandbar">
          <Link className="brand brandlink" href="/">First<span>Cert</span></Link>
          <span className="status">Private editorial review · No course credit</span>
        </header>
        <section className="course-intro">
          <p className="eyebrow">Draft curriculum v{audit.version}</p>
          <h1>Course editorial audit</h1>
          <p className="lead">Inspectable lesson inventory and topic crosswalk. This is a reviewer aid,
            not an assertion that Tennessee has approved any part of the course.</p>
          <Link className="course-manual-link" href="/course-preview">← Return to private course</Link>
          <div className="course-warning" role="note">
            <strong>Not TABC approved — regulatory and instructional verification are unresolved.</strong>
            Planned classroom minutes are an editorial allocation, not actual supervised attendance.
            A topic mapped to a section does not prove that the source supports every claim or
            that the lesson satisfies Tennessee rules. An independent reviewer must check each source.
          </div>
        </section>

        <section aria-labelledby="editorial-audit-stats">
          <h2 id="editorial-audit-stats">Draft content inventory</h2>
          <div className="audit-stat-grid">
            <div><strong>{audit.metrics.lessonCount}</strong><span>Draft lessons</span></div>
            <div><strong>{audit.metrics.teachingSectionCount}</strong><span>Teaching sections</span></div>
            <div><strong>{audit.metrics.coreWrittenWords.toLocaleString()}</strong><span>Core instructional words</span></div>
            <div><strong>{audit.metrics.knowledgeCheckCount}</strong><span>Formative questions</span></div>
            <div><strong>{audit.metrics.practiceQuestionCount}</strong><span>Noncredit practice questions</span></div>
            <div><strong>{audit.metrics.facilitatorRoleplays}</strong><span>Facilitator role-plays</span></div>
            <div><strong>{audit.metrics.decisionLabCases}</strong><span>Decision-lab cases</span></div>
            <div><strong>{audit.metrics.crosswalkMapped}/{audit.metrics.crosswalkTotal}</strong><span>Section references found</span></div>
          </div>
          <p className="fine-print">Planned instructor agenda: {audit.plannedAgendaMinutes} minutes.
            <strong> Verified instructional minutes: none.</strong> A rough silent-reading estimate
            cannot substitute for a real observed class, self-paced accessibility testing or TABC approval.</p>
          {audit.structuralAlerts.length > 0 &&
            <div className="course-warning" role="alert"><strong>Structural alerts:</strong>
              <ul>{audit.structuralAlerts.map(alert => <li key={alert}>{alert}</li>)}</ul>
            </div>}
          <div className="audit-table-scroll">
            <table className="audit-table">
              <caption>Draft module coverage and planned time — no training time verified</caption>
              <thead><tr>
                <th scope="col">Module</th><th scope="col">Planned min</th>
                <th scope="col">Written words</th><th scope="col">Core silent read est.</th>
                <th scope="col">Sections</th><th scope="col">Activities</th><th scope="col">Citations</th>
              </tr></thead>
              <tbody>{audit.inventory.map(unit => <tr key={unit.lessonId}>
                <th scope="row">{unit.title}</th>
                <td>{unit.plannedMinutes}</td><td>{unit.coreWrittenWords}</td>
                <td>{unit.estimatedSilentReadingMinutes} min</td><td>{unit.teachingSections}</td>
                <td>{unit.roleplays} role-plays, {unit.knowledgeChecks} checks, {unit.decisionLabCases} lab cases</td>
                <td>{unit.sourceCount} source links</td>
              </tr>)}</tbody>
            </table>
          </div>
          <p className="fine-print">Silent-reading estimate assumes 180 words/minute for core lesson text only.
            It excludes role-plays, feedback, instructor teaching and discussion; it is not a quality score.</p>
        </section>

        <section aria-labelledby="editorial-audit-crosswalk">
          <h2 id="editorial-audit-crosswalk">Topic-to-lesson crosswalk</h2>
          <p>Each row identifies actual section headings and their associated lesson bibliography.
            These are <strong>editorial pointers only</strong>, not a legal compliance opinion.
            Every topic remains unverified by TABC.</p>
          <div className="audit-table-scroll">
            <table className="audit-table">
              <thead><tr><th scope="col">Draft topic</th><th scope="col">Evidence pointers</th><th scope="col">Editorial state</th></tr></thead>
              <tbody>{audit.crosswalk.map(item => <tr key={item.id}>
                <th scope="row"><span>{item.topic}</span><small>{item.group}</small></th>
                <td><ul>{item.anchors.map(anchor =>
                  <li key={anchor.lessonId + anchor.heading}>
                    <strong>{anchor.title || anchor.lessonId}:</strong> {anchor.heading}
                    {anchor.found ? "" : " — missing section"}
                    {anchor.sourceUrls.length > 0 && <div className="audit-citations">
                      {anchor.sourceUrls.map((url,index) =>
                        <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                          Lesson source {index+1}</a>)}
                    </div>}
                  </li>)}</ul></td>
                <td>{item.mapped ? "Mapped, unverified" : "Broken section reference"}</td>
              </tr>)}</tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="competency-blueprint">
          <h2 id="competency-blueprint">Skill and assessment blueprint</h2>
          <p>Each suggested reviewer exercise asks someone to demonstrate an observable service
            decision. The rubric provides discussion criteria; question links are manually
            curated editorial associations, <strong>not validated measures of competence</strong>.
            None of this constitutes a delivered assessment or qualifies anyone for a permit.</p>
          <p className="fine-print">
            {audit.metrics.competencyCount} proposed skills ·
            {" "}{audit.metrics.competenciesWithMultipleQuizLinks} with two or more linked practice questions ·
            {" "}{audit.metrics.competenciesNeedingQuestionReview} needing assessment review ·
            {" "}{audit.metrics.practiceQuestionsWithoutCompetencyLink} practice questions without a topic association.
            Zero linked questions is an assessment gap, not proof the skill is absent from the lesson.
          </p>
          <div className="course-warning" role="note">
            <strong>Assessment quality has not been verified.</strong> Mapping a question to a
            learning objective does not show that its distractors are effective, its content
            is correct, or that a learner can perform the skill in a restaurant.
            Conduct independent instructional and legal review before relying on any result.
          </div>
          <div className="course-review">
            {audit.competencyAudit.map(item => (
              <details key={item.topicId}>
                <summary>
                  {item.topic || item.topicId} — {item.status === "unassessed"
                    ? "No linked quiz questions"
                    : item.status === "thin"
                      ? "One linked question: review needed"
                      : item.status === "broken"
                        ? "Broken editorial reference"
                        : "Multiple linked questions (unvalidated)"}
                </summary>
                <h3>{item.observableSkill}</h3>
                <p><strong>Facilitator prompt:</strong> {item.reviewerPrompt}</p>
                <p><strong>Suggested observation rubric:</strong></p>
                <ol>{item.rubric.map(criterion => <li key={criterion}>{criterion}</li>)}</ol>
                <p><strong>Related private practice items:</strong></p>
                {item.questionLinks.length > 0 ? (
                  <ul>{item.questionLinks.map(q => <li key={q.id}>
                    <strong>{q.id}</strong> ({q.lessonId || "missing lesson"}): {q.prompt || "MISSING QUESTION"}
                  </li>)}</ul>
                ) : (
                  <p>No directly linked multiple-choice item. The practical reviewer prompt is
                    still a draft teaching aid, not an actual scored evaluation.</p>
                )}
                <p className="fine-print">No learner observed · No psychometric validation · No TABC approval</p>
              </details>
            ))}
          </div>
          {audit.unlinkedQuestionIds.length > 0 &&
            <p role="alert">Practice items without a proposed competency association:
              {" "}{audit.unlinkedQuestionIds.join(", ")}</p>}
        </section>

        <section aria-labelledby="practice-question-quality">
          <h2 id="practice-question-quality">Practice item-quality review</h2>
          <p>This is an authoring workbench, not a validated testing program.
            We revised 15 questions to replace overly obvious or misleading
            distractors. Every item still requires independent review for
            accuracy, accessibility, fairness and assessment value.</p>
          <p className="fine-print">
            Editorial revision: {audit.distractorRevisionDate} ·
            {" "}{audit.questionQuality.revisedQuestionCount} questions revised ·
            {" "}{audit.questionQuality.unchangedQuestionCount} unchanged in this pass ·
            {" "}{audit.questionQuality.totalQuestions} total.
          </p>
          <p>Correct-answer positions across the private noncredit bank (aggregate only):
            {" "}{audit.questionQuality.keyPositionCounts.map((count, i) =>
              `${String.fromCharCode(65 + i)}: ${count}`).join(" · ")}.
            This reduces a superficial guessing cue; balanced positions
            <strong> do not establish a reliable or valid assessment.</strong></p>
          <div className="course-warning" role="note">
            <strong>Human item-quality review remains incomplete.</strong>
            Strong distractors require testing with actual subject-matter experts and
            usability review, not just an answer-position check or a writing revision.
            No regulatory approval, learner identity evidence or grading-credit result follows.
          </div>
          <div className="course-review">
            {audit.questionQuality.revisions.map(item =>
              <details key={item.questionId}>
                <summary><strong>{item.questionId}</strong> — {item.prompt}</summary>
                <p><strong>Original weakness:</strong> {item.originalProblem}</p>
                <p><strong>Revision intent:</strong> {item.intendedImprovement}</p>
                <p className="fine-print">Pending expert item review. Answer keys are not in this audit.</p>
              </details>)}
          </div>
        </section>

        <section aria-labelledby="question-evidence-ledger">
          <h2 id="question-evidence-ledger">40-question source trace and editorial exceptions</h2>
          <p>Each question has manually assigned underlying source links, a statement of what the
            sources are meant to support, and any pending editorial escalation. These are
            <strong> source pointers, not independent answer validation or a qualifying exam.</strong>
            A reviewer must recheck official updates and every answer choice before approval.</p>
          <p className="fine-print">
            Source review snapshot: {audit.sourceReviewDate} ·
            {" "}{audit.metrics.questionEvidenceMapped}/{audit.metrics.practiceQuestionCount} question traces mapped ·
            {" "}{audit.metrics.questionEvidenceSources} reference resources ·
            {" "}{audit.metrics.questionEvidenceHoldCount} editorial holds.
            A zero structural-alert count does not mean the course is legally approved.
          </p>
          <div className="course-warning" role="note">
            <strong>Conflicting current official guidance:</strong> The dedicated TABC server-permit
            page says two years for permits issued since January 1, 2025, but the broad TABC
            FAQ still includes five-year language. The 2025-specific practice item uses the
            dedicated page; its conflict remains flagged for authoritative reconciliation.
            The separate online-instructor and instruction-duration issues also remain open.
          </div>
          <h3>Editorial holds requiring review</h3>
          <ul>{audit.questionEvidenceHolds.map(item =>
            <li key={item.questionId}><strong>{item.questionId}</strong> — {item.hold}:
              {" "}{item.editorialNote}</li>)}</ul>
          <div className="course-review">
            {audit.questionEvidence.map(item =>
              <details key={item.questionId} id={"source-question-" + item.questionId}>
                <summary>
                  <strong>{item.questionId}</strong> — {item.prompt}
                  {item.hold !== "none" ? " · REVIEW HOLD" : ""}
                </summary>
                <p><strong>Editorial evidence type:</strong> {item.basis.replaceAll("-", " ")}</p>
                <p><strong>Trace note:</strong> {item.editorialNote}</p>
                <p><strong>Underlying reference material:</strong></p>
                <ul>{item.sources.map(src => <li key={src.id}>
                  {src.url ? <a href={src.url} target="_blank" rel="noopener noreferrer">{src.title}</a>
                    : <strong>Missing source: {src.id}</strong>}
                  {src.scope && <p className="fine-print">{src.scope}</p>}
                </li>)}</ul>
                <p className="fine-print">No answer-key exposure · No psychometric validation ·
                  No TABC approval</p>
              </details>)}
          </div>
        </section>

        <section aria-labelledby="editorial-audit-blockers">
          <h2 id="editorial-audit-blockers">Non-negotiable approval blockers</h2>
          <p>These are open requirements. Neither a complete source crosswalk nor the contents
            of this page clears any regulatory or commercial release gate.</p>
          <ol className="audit-blockers">{audit.blockers.map(item =>
            <li key={item.title}>
              <h3>{item.gate} — {item.title}</h3>
              <p>{item.detail}</p>
              <strong>Unresolved</strong>
            </li>)}</ol>
        </section>

        <EditorialReviewWorksheet audit={audit} />

        <footer className="course-footer">
          <p>FirstCert · Private reviewer-only material. No learner authentication, official attendance,
            TABC-accredited examination, certification, state permit, or commercial enrollment is provided.</p>
        </footer>
      </div>
    </main>
  );
}
