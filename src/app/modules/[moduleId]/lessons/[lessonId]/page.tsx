import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/CodeBlock";
import { Exercise } from "@/components/Exercise";
import { Html } from "@/components/Html";
import { LessonEnd } from "@/components/LessonEnd";
import { LessonDoneTag, TrackLesson } from "@/components/progress";
import { Stage } from "@/components/stage/Stage";
import { getLesson, getLiveModuleIds, getModuleIndex } from "@/lib/content";

type Props = PageProps<"/modules/[moduleId]/lessons/[lessonId]">;

export async function generateStaticParams() {
  const ids = await getLiveModuleIds();
  const all = await Promise.all(ids.map(async (moduleId) => (await getModuleIndex(moduleId)).lessons.map((l) => ({ moduleId, lessonId: l.id }))));
  return all.flat();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { moduleId, lessonId } = await params;
  const lesson = await getLesson(moduleId, lessonId);
  return { title: lesson.title, description: lesson.summary };
}

const Bulb = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" />
  </svg>
);

export default async function LessonPage({ params }: Props) {
  const { moduleId, lessonId } = await params;
  const [t, index] = await Promise.all([getLesson(moduleId, lessonId), getModuleIndex(moduleId)]);
  const i = index.lessons.findIndex((l) => l.id === lessonId);
  const summary = index.lessons[i];
  const group = index.groups.find((g) => g.id === summary.groupId)!;
  const pick = (l?: { id: string; title: string }) => (l ? { id: l.id, title: l.title } : null);

  return (
    <div className="main-in">
      <TrackLesson moduleId={moduleId} lessonId={lessonId} />
      <div className="crumbs">
        <Link href={`/modules/${moduleId}`}>{index.module.title}</Link><span>/</span><span>Tier {group.tier}: {group.title}</span>
      </div>
      <header className="lesson-head">
        <h1>{t.title}</h1>
        <p className="lede">{t.summary}</p>
        <div className="lesson-meta">
          <span className="tag">Lesson {i + 1} of {index.lessons.length}</span>
          <span className="tag">{t.minutes} min</span>
          <LessonDoneTag moduleId={moduleId} lessonId={lessonId} />
        </div>
      </header>

      <section className="block">
        <h2>The idea</h2>
        <Html className="prose" html={t.idea} />
        {t.analogy && (
          <div className="analogy"><Bulb /><Html as="p" html={t.analogy} /></div>
        )}
        {t.keyPoints && (
          <ul className="keypoints">{t.keyPoints.map((k) => <Html as="li" key={k} html={k} />)}</ul>
        )}
      </section>

      {t.viz.length > 0 && (
        <section className="block">
          <h2>Watch it run</h2>
          <p className="block-sub">Press play, or step with the arrows (keyboard arrows work too). Switch tabs to try other scenarios.</p>
          <Stage scenarios={t.viz} />
        </section>
      )}

      {t.behind && (
        <section className="block">
          <h2>Behind the scenes</h2>
          <Html className="prose prose-behind" html={t.behind.text} />
          {t.behind.viz.length > 0 && <Stage scenarios={t.behind.viz} />}
        </section>
      )}

      {t.examples.length > 0 && (
        <section className="block">
          <h2>Code examples</h2>
          <p className="block-sub">Read them, run them, change them. Each one shows a pattern you will meet in real AI code.</p>
          {t.examples.map((e) => (
            <div className="example" key={e.title}>
              <h3>{e.title}</h3>
              {e.text && <Html as="p" html={e.text} />}
              <CodeBlock code={e.code} lang={e.lang} title={e.file} out={e.out} />
            </div>
          ))}
        </section>
      )}

      {t.useCases.length > 0 && (
        <section className="block">
          <h2>Where you will use it</h2>
          <p className="block-sub">Real situations from AI engineering work.</p>
          <div className="usecases">
            {t.useCases.map((u) => (
              <div className="usecase" key={u.title}><h4>{u.title}</h4><Html as="p" html={u.text} /></div>
            ))}
          </div>
        </section>
      )}

      {t.pitfalls.length > 0 && (
        <section className="block">
          <h2>Common mistakes</h2>
          <div className="pits">
            {t.pitfalls.map((p, k) => (
              <div className="pit" key={k}>
                <div className="bad"><b>Avoid</b><Html as="span" html={p.bad} /></div>
                <div className="good"><b>Do this</b><Html as="span" html={p.good} /></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="block">
        <h2>Practice</h2>
        <p className="block-sub">Try each one in your editor first. Open the hint if you get stuck, then compare with the answer.</p>
        {t.exercises.map((x, k) => (
          <Exercise
            key={x.title}
            n={k + 1}
            title={x.title}
            level={x.level}
            starter={x.starter}
            question={<Html as="p" html={x.q} />}
            hint={<Html as="span" html={x.hint} />}
            solution={<CodeBlock code={x.solution} title="One possible answer" out={x.out} />}
          />
        ))}
      </section>

      <LessonEnd moduleId={moduleId} lessonId={lessonId} prev={pick(index.lessons[i - 1])} next={pick(index.lessons[i + 1])} />
    </div>
  );
}
