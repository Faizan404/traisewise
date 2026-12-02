import Link from "next/link";
import { Stage } from "@/components/stage/Stage";
import { MiniBar, ResumeLink, WeekStatus } from "@/components/progress";
import { getHeroScenario, getModuleIndex, getModules, type ModuleIndex } from "@/lib/content";

export default async function HomePage() {
  const [modules, hero] = await Promise.all([getModules(), getHeroScenario()]);
  const live = modules.find((m) => m.live);
  const index = live ? await getModuleIndex(live.id) : null;

  return (
    <main id="main">
      <div className="wrap">
        <section className="hero">
          <div>
            <h1>Watch Python think, one line at a time.</h1>
            <p className="lede">
              Interactive lessons for people who want to become AI engineers. Every idea runs in front of you, step by step. Then you practice it and prove it in a mock interview.
            </p>
            {index && (
              <>
                <div className="hero-actions">
                  <ResumeLink className="btn btn-primary" mode="last" moduleId={index.module.id} lessonIds={index.lessons.map((l) => l.id)} lessonTitles={{}} />
                  <a className="btn btn-quiet" href="#curriculum">See the curriculum</a>
                </div>
                <p className="hero-note">{index.totals.lessons} lessons in week {index.module.week}. Free, no sign-up. Your progress stays in this browser.</p>
              </>
            )}
          </div>
          <div className="hero-stage">
            <Stage scenarios={[hero]} controls={false} autoplay loop interval={2300} compact viewBox="20 28 640 280" />
          </div>
        </section>
      </div>

      <section className="section" id="curriculum">
        <div className="wrap">
          <div className="section-head">
            <h2>One module a week</h2>
            <p>Start with the Python that AI work depends on. The next modules open one by one, each building on the last.</p>
          </div>
          <ol className="path">
            {modules.map((m) =>
              m.live && index?.module.id === m.id ? (
                <LiveWeek key={m.id} index={index} />
              ) : (
                <li key={m.id} className="week is-soon">
                  <div className="week-n">Week <b>{m.week}</b></div>
                  <div><h3>{m.title}</h3><p>{m.blurb}</p></div>
                  <div className="week-side"><span className="tag">Coming soon</span></div>
                </li>
              ),
            )}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>How every lesson works</h2>
            <p>The same five steps, in the same order, so you always know where you are.</p>
          </div>
          <ol className="flow">
            <li><h4>The idea</h4><p>A short explanation in plain English, with one picture to hold on to.</p></li>
            <li><h4>Watch it run</h4><p>Step through real code. See values, objects and calls move on screen.</p></li>
            <li><h4>Behind the scenes</h4><p>What Python itself does: memory, frames, the event loop.</p></li>
            <li><h4>Real-world use</h4><p>Where this shows up in LLM apps, agents and AI services.</p></li>
            <li><h4>Practice</h4><p>Exercises from easy to hard, with hints and full answers.</p></li>
          </ol>
        </div>
      </section>
      <footer className="footer"><div className="wrap">Tracewise. Built for learners who want to see how things work.</div></footer>
    </main>
  );
}

function LiveWeek({ index }: { index: ModuleIndex }) {
  const { module: m, groups, lessons, totals } = index;
  const href = `/modules/${m.id}`;
  return (
    <li className="week">
      <div className="week-n">Week <b>{m.week}</b></div>
      <div>
        <h3><Link href={href} style={{ color: "inherit", textDecoration: "none" }}>{m.title}</Link></h3>
        <p>{m.blurb}</p>
        <div className="week-meta">
          <span>{totals.lessons} lessons</span>
          <span>{totals.walkthroughs} animated walkthroughs</span>
          <span>{totals.questions}-question interview</span>
        </div>
        <div className="groups">
          {groups.map((g) => (
            <div className="group-cell" key={g.id}>
              <h4>{g.title}</h4>
              <p>{g.lessonIds.length} lessons. {g.blurb}</p>
              <MiniBar moduleId={m.id} lessonIds={g.lessonIds} />
            </div>
          ))}
        </div>
      </div>
      <div className="week-side">
        <WeekStatus moduleId={m.id} lessonIds={lessons.map((l) => l.id)} />
        <Link className="btn btn-primary btn-sm" href={href}>Open module</Link>
      </div>
    </li>
  );
}
