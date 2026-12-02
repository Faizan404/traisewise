import type { Metadata } from "next";
import Link from "next/link";
import { LessonListLink } from "@/components/LessonListLink";
import { BestScore, DoneCount, LessonNumber, ResumeLink } from "@/components/progress";
import { getModuleIndex, getQuiz } from "@/lib/content";

export async function generateMetadata({ params }: PageProps<"/modules/[moduleId]">): Promise<Metadata> {
  const { module } = await getModuleIndex((await params).moduleId);
  return { title: module.title, description: module.blurb };
}

export default async function ModulePage({ params }: PageProps<"/modules/[moduleId]">) {
  const { moduleId } = await params;
  const [{ module, groups, lessons, totals }, quiz] = await Promise.all([getModuleIndex(moduleId), getQuiz(moduleId)]);
  const [course, scenario, interview] = quiz.parts.map((p) => p.questions.length);
  const ids = lessons.map((l) => l.id);
  const titles = Object.fromEntries(lessons.map((l) => [l.id, l.title]));
  const byId = new Map(lessons.map((l) => [l.id, l]));

  return (
    <div className="main-in">
      <div className="crumbs"><Link href="/">Home</Link><span>/</span><span>Week {module.week}</span></div>
      <header className="mod-hero">
        <div>
          <h1>{module.title}</h1>
          <p className="lede">{module.blurb}</p>
          <div className="hero-actions" style={{ marginTop: 24 }}>
            <ResumeLink className="btn btn-primary" mode="next" moduleId={moduleId} lessonIds={ids} lessonTitles={titles} />
            <Link className="btn btn-quiet" href={`/modules/${moduleId}/interview`}>Take the interview</Link>
          </div>
        </div>
        <div className="mod-stats">
          <div className="stat"><b><DoneCount moduleId={moduleId} lessonIds={ids} /></b><span>Lessons done</span></div>
          <div className="stat"><b><BestScore moduleId={moduleId} total={totals.questions} /></b><span>Best interview score</span></div>
          <div className="stat"><b>{totals.exercises}</b><span>Practice exercises</span></div>
          <div className="stat"><b>{Math.round(totals.minutes / 60)} h</b><span>Estimated study time</span></div>
        </div>
      </header>

      {groups.map((g) => (
        <section className="mod-group" key={g.id}>
          <div className="mod-group-head">
            <h2>Tier {g.tier}: {g.title}</h2>
            <p><DoneCount moduleId={moduleId} lessonIds={g.lessonIds} suffix=" done" /></p>
          </div>
          <ol className="lessons">
            {g.lessonIds.map((id) => {
              const l = byId.get(id)!;
              return (
                <li key={id}>
                  <LessonListLink moduleId={moduleId} lessonId={id}>
                    <LessonNumber moduleId={moduleId} lessonId={id} n={l.number} />
                    <div><h4>{l.title}</h4><p>{l.summary}</p></div>
                    <span className="muted" style={{ fontSize: ".88rem" }}>{l.minutes} min</span>
                  </LessonListLink>
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <div className="quiz-cta">
        <div>
          <h3>Finish with a mock interview</h3>
          <p>{totals.questions} questions: {course} on what you learned, {scenario} real-world scenarios, and {interview} classic interview questions. Score {quiz.passMark} or more to complete the module.</p>
        </div>
        <Link className="btn btn-primary" href={`/modules/${moduleId}/interview`}>Start the interview</Link>
      </div>
    </div>
  );
}
