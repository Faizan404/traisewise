(function () {
  const $app = document.getElementById('app');
  const esc = HL.esc;
  const MOD = COURSE.modules[0];
  const T = COURSE.topics;
  let stages = [];

  /* ---------- Progress (localStorage) ---------- */
  const KEY = 'tracewise-progress-v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const P = Object.assign({ done: {}, quiz: null, last: null }, load());
  const save = () => localStorage.setItem(KEY, JSON.stringify(P));
  const doneCount = () => T.filter((t) => P.done[t.id]).length;
  const pct = () => Math.round((doneCount() / T.length) * 100);

  /* ---------- Small templates ---------- */
  const codeBlock = (code, { lang = 'python', title, out } = {}) => `
    <div class="code">
      <div class="code-head"><span>${esc(title || (lang === 'python' ? 'Python' : lang))}</span><button class="code-copy" type="button">Copy</button></div>
      <pre><code>${HL.auto(code.replace(/^\n/, '').replace(/\s+$/, ''), lang)}</code></pre>
      ${out ? `<div class="code-out">${esc(out)}</div>` : ''}
    </div>`;

  const bulb = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>`;

  function sidebar(activeId) {
    let html = `<div class="side-head"><a href="#/module/${MOD.id}"><h3>${esc(MOD.title)}</h3></a>
      <div class="side-prog"><div class="minibar"><i style="width:${pct()}%"></i></div><span>${doneCount()} of ${T.length}</span></div></div>`;
    let n = 0;
    COURSE.groups.forEach((g) => {
      const items = T.filter((t) => t.group === g.id);
      html += `<div class="side-group">Tier ${g.tier}: ${esc(g.title)}</div><ul class="side-list">`;
      items.forEach((t) => {
        n++;
        html += `<li><a href="#/lesson/${t.id}" class="${P.done[t.id] ? 'is-done' : ''}" ${t.id === activeId ? 'aria-current="page"' : ''}><span class="chk" aria-hidden="true">✓</span><span>${esc(t.title)}</span></a></li>`;
      });
      html += `</ul>`;
    });
    html += `<ul class="side-list side-quiz"><li><a href="#/quiz" class="${P.quiz && P.quiz.passed ? 'is-done' : ''}" ${activeId === 'quiz' ? 'aria-current="page"' : ''}><span class="chk" aria-hidden="true">✓</span><span>Module interview: 50 questions</span></a></li></ul>`;
    return `<aside class="side" aria-label="Lessons">${html}</aside>`;
  }

  function setNav(which) {
    document.querySelectorAll('.topnav a').forEach((a) => a.toggleAttribute('aria-current', a.dataset.nav === which));
    if (which) document.querySelectorAll('.topnav a[aria-current]').forEach((a) => a.setAttribute('aria-current', 'page'));
    document.querySelector('.menu-btn').hidden = !(which === 'learn' || which === 'quiz');
    document.body.classList.remove('side-open');
  }

  function mountStages(root) {
    root.querySelectorAll('[data-stage]').forEach((el) => {
      const data = JSON.parse(el.dataset.stage);
      const scen = data.ref === 'hero' ? HERO : (data.behind ? T[data.t].behind.viz : T[data.t].viz);
      stages.push(new Stage(el, scen, data.opts || {}));
    });
  }

  /* ---------- Hero scenario ---------- */
  const HERO = [{
    name: 'Streaming a model reply',
    outJoin: ' ',
    code: R`def stream(reply):
    for word in reply.split():
        yield word

for token in stream("Hi from your model"):
    print(token, end=" ")`,
    steps: [
      { line: 5, say: 'The loop asks <code>stream()</code> for its first value. Nothing has run inside the function yet.', do: [
        ['frame', 'gen', 30, 40, 300, 200, 'generator: stream()'],
        ['note', 'state', 46, 74, 'state: created'],
        ['frame', 'loop', 380, 40, 270, 200, 'for loop'],
        ['var', 'tok', 400, 90, 'token'],
        ['box', 'v', 490, 90, '?', 120],
      ] },
      { line: 2, say: 'Python runs the function until it reaches <code>yield</code>. It splits the reply into words.', hl: 'gen', do: [
        ['set', 'state', { label: 'state: running' }],
        ['chip', 'w0', 46, 110, 'Hi'], ['chip', 'w1', 92, 110, 'from'], ['chip', 'w2', 152, 110, 'your'], ['chip', 'w3', 212, 110, 'model'],
      ] },
      { line: 3, say: '<b>yield</b> hands one word out, then the function pauses right here. Its local variables stay alive.', do: [
        ['move', 'w0', 500, 160], ['set', 'state', { label: 'state: paused at yield' }], ['cls', 'gen', 'warn'],
        ['set', 'v', { label: '"Hi"' }], ['link', 'tok', 'v'],
      ] },
      { line: 6, say: 'The loop body prints the token at once. The user sees text before the model has finished.', out: 'Hi', do: [['del', 'w0']] },
      { line: 3, say: 'Next loop turn: the function wakes up where it paused and yields the next word.', hl: 'gen', do: [
        ['cls', 'gen', ''], ['move', 'w1', 500, 160], ['set', 'v', { label: '"from"' }],
      ] },
      { line: 6, say: 'Printed. Each word costs almost no memory, because only one is in flight.', out: 'from', do: [['del', 'w1']] },
      { line: 3, say: 'Same again for "your" and "model". This is how chat apps show replies word by word.', do: [['del', 'w2'], ['move', 'w3', 500, 160], ['set', 'v', { label: '"model"' }]], out: 'your' },
      { line: 5, say: 'No words left, so the generator raises <code>StopIteration</code>. The <code>for</code> loop catches it and ends quietly.', out: 'model', do: [
        ['del', 'w3'], ['set', 'state', { label: 'state: finished' }], ['cls', 'gen', 'ok'], ['unlink', 'tok', 'v'], ['set', 'v', { label: 'done' }],
      ] },
    ],
  }];

  /* ---------- Views ---------- */
  function viewHome() {
    setNav('home');
    const groupsHtml = COURSE.groups.map((g) => {
      const items = T.filter((t) => t.group === g.id);
      const d = items.filter((t) => P.done[t.id]).length;
      return `<div class="group-cell"><h4>${esc(g.title)}</h4><p>${items.length} lessons. ${esc(g.blurb)}</p><div class="minibar"><i style="width:${items.length ? (d / items.length) * 100 : 0}%"></i></div></div>`;
    }).join('');
    const resume = P.last && T.find((t) => t.id === P.last);
    $app.innerHTML = `
    <main id="main">
      <div class="wrap">
        <section class="hero">
          <div>
            <h1>Watch Python think, one line at a time.</h1>
            <p class="lede">Interactive lessons for people who want to become AI engineers. Every idea runs in front of you, step by step. Then you practice it and prove it in a mock interview.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="${resume ? '#/lesson/' + resume.id : '#/lesson/' + T[0].id}">${resume ? 'Continue learning' : 'Start week 1'}</a>
              <a class="btn btn-quiet" href="#curriculum">See the curriculum</a>
            </div>
            <p class="hero-note">${T.length} lessons in week 1. Free, no sign-up. Your progress stays in this browser.</p>
          </div>
          <div class="hero-stage"><div data-stage='${JSON.stringify({ ref: 'hero', opts: { controls: false, autoplay: true, loop: true, interval: 2300, compact: true, vb: '20 28 640 280' } })}'></div></div>
        </section>
      </div>

      <section class="section" id="curriculum">
        <div class="wrap">
          <div class="section-head">
            <h2>One module a week</h2>
            <p>Start with the Python that AI work depends on. The next modules open one by one, each building on the last.</p>
          </div>
          <ol class="path">
            ${COURSE.modules.map((m) => m.live ? `
              <li class="week">
                <div class="week-n">Week <b>${m.week}</b></div>
                <div>
                  <h3><a href="#/module/${m.id}" style="color:inherit;text-decoration:none">${esc(m.title)}</a></h3>
                  <p>${esc(m.blurb)}</p>
                  <div class="week-meta"><span>${T.length} lessons</span><span>${T.reduce((a, t) => a + (t.viz ? t.viz.length : 0) + (t.behind && t.behind.viz ? t.behind.viz.length : 0), 0)} animated walkthroughs</span><span>50-question interview</span></div>
                  <div class="groups">${groupsHtml}</div>
                </div>
                <div class="week-side">
                  ${pct() === 100 && P.quiz && P.quiz.passed ? '<span class="tag tag-done">Completed</span>' : `<span class="tag tag-live">${pct()}% done</span>`}
                  <a class="btn btn-primary btn-sm" href="#/module/${m.id}">Open module</a>
                </div>
              </li>` : `
              <li class="week is-soon" aria-disabled="true">
                <div class="week-n">Week <b>${m.week}</b></div>
                <div><h3>${esc(m.title)}</h3><p>${esc(m.blurb)}</p></div>
                <div class="week-side"><span class="tag">Coming soon</span></div>
              </li>`).join('')}
          </ol>
        </div>
      </section>

      <section class="section">
        <div class="wrap">
          <div class="section-head">
            <h2>How every lesson works</h2>
            <p>The same five steps, in the same order, so you always know where you are.</p>
          </div>
          <ol class="flow">
            <li><h4>The idea</h4><p>A short explanation in plain English, with one picture to hold on to.</p></li>
            <li><h4>Watch it run</h4><p>Step through real code. See values, objects and calls move on screen.</p></li>
            <li><h4>Behind the scenes</h4><p>What Python itself does: memory, frames, the event loop.</p></li>
            <li><h4>Real-world use</h4><p>Where this shows up in LLM apps, agents and AI services.</p></li>
            <li><h4>Practice</h4><p>Exercises from easy to hard, with hints and full answers.</p></li>
          </ol>
        </div>
      </section>
      <footer class="footer"><div class="wrap">Tracewise. Built for learners who want to see how things work.</div></footer>
    </main>`;
    mountStages($app);
  }

  function viewModule() {
    setNav('learn');
    let n = 0;
    const first = T.find((t) => !P.done[t.id]) || T[0];
    const groups = COURSE.groups.map((g) => {
      const items = T.filter((t) => t.group === g.id);
      return `<section class="mod-group">
        <div class="mod-group-head"><h2>Tier ${g.tier}: ${esc(g.title)}</h2><p>${items.filter((t) => P.done[t.id]).length} of ${items.length} done</p></div>
        <ol class="lessons">${items.map((t) => { n++; return `<li><a href="#/lesson/${t.id}" class="${P.done[t.id] ? 'is-done' : ''}"><span class="n">${P.done[t.id] ? '✓' : n}</span><div><h4>${esc(t.title)}</h4><p>${esc(t.summary)}</p></div><span class="muted" style="font-size:.88rem">${t.minutes} min</span></a></li>`; }).join('')}</ol>
      </section>`;
    }).join('');
    $app.innerHTML = `<div class="shell">${sidebar(null)}<main class="main" id="main"><div class="main-in">
      <div class="crumbs"><a href="#/">Home</a><span>/</span><span>Week ${MOD.week}</span></div>
      <header class="mod-hero">
        <div><h1>${esc(MOD.title)}</h1><p class="lede">${esc(MOD.blurb)}</p>
          <div class="hero-actions" style="margin-top:24px"><a class="btn btn-primary" href="#/lesson/${first.id}">${doneCount() ? 'Continue with ' + esc(first.title) : 'Start the first lesson'}</a><a class="btn btn-quiet" href="#/quiz">Take the interview</a></div></div>
        <div class="mod-stats">
          <div class="stat"><b>${doneCount()}/${T.length}</b><span>Lessons done</span></div>
          <div class="stat"><b>${P.quiz ? P.quiz.best + '/50' : 'Not yet'}</b><span>Best interview score</span></div>
          <div class="stat"><b>${T.reduce((a, t) => a + t.exercises.length, 0)}</b><span>Practice exercises</span></div>
          <div class="stat"><b>${Math.round(T.reduce((a, t) => a + t.minutes, 0) / 60)} h</b><span>Estimated study time</span></div>
        </div>
      </header>
      ${groups}
      <div class="quiz-cta"><div><h3>Finish with a mock interview</h3><p>50 questions: 25 on what you learned, 10 real-world scenarios, and 15 classic interview questions. Score 35 or more to complete the module.</p></div><a class="btn btn-primary" href="#/quiz">Start the interview</a></div>
    </div></main></div>`;
  }

  function viewLesson(id) {
    const i = T.findIndex((t) => t.id === id);
    if (i < 0) return viewModule();
    setNav('learn');
    const t = T[i];
    P.last = t.id; save();
    const g = COURSE.groups.find((x) => x.id === t.group);
    const prev = T[i - 1], next = T[i + 1];
    const stageAttr = (behind) => esc(JSON.stringify({ t: i, behind }));

    $app.innerHTML = `<div class="shell">${sidebar(t.id)}<main class="main" id="main"><div class="main-in">
      <div class="crumbs"><a href="#/module/${MOD.id}">${esc(MOD.title)}</a><span>/</span><span>Tier ${g.tier}: ${esc(g.title)}</span></div>
      <header class="lesson-head">
        <h1>${esc(t.title)}</h1>
        <p class="lede">${esc(t.summary)}</p>
        <div class="lesson-meta"><span class="tag">Lesson ${i + 1} of ${T.length}</span><span class="tag">${t.minutes} min</span>${P.done[t.id] ? '<span class="tag tag-done">Completed</span>' : ''}</div>
      </header>

      <section class="block">
        <h2>The idea</h2>
        <div class="prose" style="margin-top:16px">${t.idea}</div>
        ${t.analogy ? `<div class="analogy">${bulb}<p>${t.analogy}</p></div>` : ''}
        ${t.keyPoints ? `<ul class="keypoints">${t.keyPoints.map((k) => `<li>${k}</li>`).join('')}</ul>` : ''}
      </section>

      ${t.viz ? `<section class="block">
        <h2>Watch it run</h2>
        <p class="block-sub">Press play, or step with the arrows (keyboard arrows work too). Switch tabs to try other scenarios.</p>
        <div data-stage='${stageAttr(false)}'></div>
      </section>` : ''}

      ${t.behind ? `<section class="block">
        <h2>Behind the scenes</h2>
        <div class="prose" style="margin:16px 0 24px">${t.behind.text}</div>
        ${t.behind.viz ? `<div data-stage='${stageAttr(true)}'></div>` : ''}
      </section>` : ''}

      ${t.examples ? `<section class="block">
        <h2>Code examples</h2>
        <p class="block-sub">Read them, run them, change them. Each one shows a pattern you will meet in real AI code.</p>
        ${t.examples.map((e) => `<div class="example"><h3>${esc(e.title)}</h3>${e.text ? `<p>${e.text}</p>` : ''}${codeBlock(e.code, { lang: e.lang, title: e.file, out: e.out })}</div>`).join('')}
      </section>` : ''}

      ${t.useCases ? `<section class="block">
        <h2>Where you will use it</h2>
        <p class="block-sub">Real situations from AI engineering work.</p>
        <div class="usecases">${t.useCases.map((u) => `<div class="usecase"><h4>${esc(u.title)}</h4><p>${u.text}</p></div>`).join('')}</div>
      </section>` : ''}

      ${t.pitfalls ? `<section class="block">
        <h2>Common mistakes</h2>
        <div class="pits" style="margin-top:16px">${t.pitfalls.map((p) => `<div class="pit"><div class="bad"><b>Avoid</b>${p.bad}</div><div class="good"><b>Do this</b>${p.good}</div></div>`).join('')}</div>
      </section>` : ''}

      <section class="block">
        <h2>Practice</h2>
        <p class="block-sub">Try each one in your editor first. Open the hint if you get stuck, then compare with the answer.</p>
        ${t.exercises.map((x, k) => `<div class="exercise">
          <div class="exercise-top"><h4>${k + 1}. ${esc(x.title)}</h4><span class="lvl lvl-${x.level}">${x.level}</span></div>
          <p>${x.q}</p>
          <textarea class="ex-scratch" spellcheck="false" aria-label="Your answer for exercise ${k + 1}" placeholder="Write your attempt here (it is not saved)">${esc(x.starter || '')}</textarea>
          <div class="ex-actions"><button class="btn btn-quiet btn-sm" data-reveal="h${k}" aria-expanded="false">Show hint</button><button class="btn btn-quiet btn-sm" data-reveal="s${k}" aria-expanded="false">Show answer</button></div>
          <div class="ex-reveal" id="${t.id}-h${k}" hidden><div class="ex-hint">${x.hint}</div></div>
          <div class="ex-reveal" id="${t.id}-s${k}" hidden>${codeBlock(x.solution, { title: 'One possible answer', out: x.out })}</div>
        </div>`).join('')}
      </section>

      <div class="lesson-end">
        <div><h3>${P.done[t.id] ? 'Lesson completed' : 'Done with this lesson?'}</h3><p>${next ? 'Next up: ' + esc(next.title) : 'Last lesson. The module interview is next.'}</p></div>
        <div class="lesson-end-actions">
          ${prev ? `<a class="btn btn-quiet" href="#/lesson/${prev.id}">Previous</a>` : ''}
          <button class="btn ${P.done[t.id] ? 'btn-quiet' : 'btn-primary'}" data-complete="${t.id}">${P.done[t.id] ? 'Mark as not done' : 'Mark complete and continue'}</button>
        </div>
      </div>
    </div></main></div>`;

    mountStages($app);
    $app.querySelectorAll('[data-reveal]').forEach((b) => b.addEventListener('click', () => {
      const box = document.getElementById(`${t.id}-${b.dataset.reveal}`);
      box.hidden = !box.hidden;
      b.setAttribute('aria-expanded', !box.hidden);
      const isHint = b.dataset.reveal[0] === 'h';
      b.textContent = (box.hidden ? 'Show ' : 'Hide ') + (isHint ? 'hint' : 'answer');
      if (!box.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) gsap.from(box, { opacity: 0, y: -6, duration: 0.3 });
    }));
    $app.querySelector('[data-complete]').addEventListener('click', () => {
      if (P.done[t.id]) { delete P.done[t.id]; save(); viewLesson(t.id); return; }
      P.done[t.id] = true; save();
      location.hash = next ? `#/lesson/${next.id}` : '#/quiz';
    });
  }

  /* ---------- Quiz ---------- */
  const PARTS = [
    { key: 'course', title: 'Course check', desc: 'Concepts from every lesson in this module.' },
    { key: 'scenario', title: 'Real-world scenarios', desc: 'You are on the job. What do you do?' },
    { key: 'interview', title: 'Interview classics', desc: 'Questions interviewers ask again and again.' },
  ];
  const Q = [];
  PARTS.forEach((p, pi) => QUIZ[p.key].forEach((q) => Q.push(Object.assign({ part: pi }, q))));
  let qs = null;

  const avatar = `<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="9" r="4" fill="#F2B33D"/><path d="M4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5" stroke="#F2B33D" stroke-width="2" stroke-linecap="round"/></svg>`;

  function viewQuiz() {
    setNav('quiz');
    if (!qs) return quizIntro();
    if (qs.i >= Q.length) return quizResults();
    quizQuestion();
  }

  function quizIntro() {
    $app.innerHTML = `<div class="shell">${sidebar('quiz')}<main class="main" id="main"><div class="main-in qz-wrap qz-intro">
      <div class="crumbs"><a href="#/module/${MOD.id}">${esc(MOD.title)}</a><span>/</span><span>Module interview</span></div>
      <h1>Your Python interview for AI roles</h1>
      <p class="lede">Picture a real technical interview. The interviewer starts with basics and gets harder as you go. You get feedback after each answer.</p>
      <ol class="qz-parts">
        ${PARTS.map((p, i) => `<li><b>${QUIZ[p.key].length}</b><div><h4>Part ${i + 1}: ${p.title}</h4><p>${p.desc}</p></div><span class="tag">Beginner to advanced</span></li>`).join('')}
      </ol>
      <p class="qz-rules">Take about 45 minutes. Score 35 out of 50 (70%) to complete the module. ${P.quiz ? `Your best so far is <strong>${P.quiz.best}/50</strong>.` : ''} ${doneCount() < T.length ? `You have finished ${doneCount()} of ${T.length} lessons. You can still start now.` : ''}</p>
      <button class="btn btn-primary" id="qz-start">Begin the interview</button>
    </div></main></div>`;
    document.getElementById('qz-start').addEventListener('click', () => { qs = { i: 0, answers: [] }; viewQuiz(); window.scrollTo(0, 0); });
  }

  function quizQuestion() {
    const q = Q[qs.i];
    const ans = qs.answers[qs.i];
    const part = PARTS[q.part];
    const ticks = Q.map((x, k) => {
      let c = 'p' + (x.part + 1);
      if (k === qs.i) c += ' is-now';
      else if (qs.answers[k] != null) c += qs.answers[k] === Q[k].a ? ' is-ok' : ' is-bad';
      return `<i class="${c}"></i>`;
    }).join('');
    const answered = ans != null;
    $app.innerHTML = `<div class="shell">${sidebar('quiz')}<main class="main" id="main"><div class="main-in qz-wrap">
      <div class="qz-top"><span class="qz-part">Part ${q.part + 1}: ${part.title}</span><span class="qz-count">Question ${qs.i + 1} of ${Q.length}</span></div>
      <div class="qz-ticks" aria-hidden="true">${ticks}</div>
      <article class="qz" aria-live="polite">
        <div class="qz-ask"><div class="qz-avatar">${avatar}</div><div class="qz-who"><b>Interviewer</b>${esc(q.level)} question</div></div>
        <p class="qz-q">${q.q}</p>
        ${q.code ? codeBlock(q.code) : ''}
        <div class="qz-opts" role="group" aria-label="Answers">
          ${q.options.map((o, k) => {
            let c = '';
            if (answered) c = k === q.a ? 'is-right' : k === ans ? 'is-wrong' : 'is-faded';
            return `<button class="qz-opt ${c}" data-k="${k}" ${answered ? 'disabled' : ''}><span class="ltr">${'ABCD'[k]}</span><span>${o}</span></button>`;
          }).join('')}
        </div>
        ${answered ? `<div class="qz-explain ${ans === q.a ? 'ok' : 'bad'}"><h4>${ans === q.a ? 'Correct' : 'Not quite. The answer is ' + 'ABCD'[q.a] + '.'}</h4><p>${q.why}</p></div>` : ''}
        <div class="qz-nav">
          <button class="btn btn-quiet btn-sm" id="qz-quit">Save and leave</button>
          ${answered ? `<button class="btn btn-primary" id="qz-next">${qs.i === Q.length - 1 ? 'See my results' : 'Next question'}</button>` : '<span class="muted" style="font-size:.92rem">Pick one answer</span>'}
        </div>
      </article>
    </div></main></div>`;
    $app.querySelectorAll('.qz-opt').forEach((b) => b.addEventListener('click', () => { qs.answers[qs.i] = +b.dataset.k; quizQuestion(); const n = document.getElementById('qz-next'); if (n) n.focus({ preventScroll: true }); }));
    const nx = document.getElementById('qz-next');
    if (nx) nx.addEventListener('click', () => { qs.i++; viewQuiz(); window.scrollTo(0, 0); });
    document.getElementById('qz-quit').addEventListener('click', () => { location.hash = '#/module/' + MOD.id; });
  }

  function quizResults() {
    const score = Q.reduce((a, q, k) => a + (qs.answers[k] === q.a ? 1 : 0), 0);
    const passed = score >= 35;
    P.quiz = { best: Math.max(score, (P.quiz && P.quiz.best) || 0), last: score, passed: passed || !!(P.quiz && P.quiz.passed) };
    save();
    const byPart = PARTS.map((p, pi) => {
      const items = Q.map((q, k) => [q, k]).filter(([q]) => q.part === pi);
      return { p, got: items.filter(([q, k]) => qs.answers[k] === q.a).length, of: items.length };
    });
    const missed = Q.map((q, k) => [q, k]).filter(([q, k]) => qs.answers[k] !== q.a);
    const C = 2 * Math.PI * 70;
    $app.innerHTML = `<div class="shell">${sidebar('quiz')}<main class="main" id="main"><div class="main-in qz-wrap">
      <div class="qz-res-head">
        <div class="qz-score ${passed ? 'pass' : ''}"><svg viewBox="0 0 168 168"><circle class="bg" cx="84" cy="84" r="70"/><circle class="fg" cx="84" cy="84" r="70" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><div class="qz-score-n"><div><b>${score}</b><span>out of 50</span></div></div></div>
        <div><h1 style="font-size:clamp(2rem,4vw,2.8rem);margin-bottom:12px">${passed ? 'You passed the interview' : 'Not there yet'}</h1>
          <p class="lede">${passed ? 'Week 1 is complete. You can explain and use the Python that AI engineering depends on.' : `You need 35 to pass. Review the questions you missed below, revisit those lessons, and try again.`}</p>
          <div class="hero-actions"><button class="btn btn-primary" id="qz-retry">Retake the interview</button><a class="btn btn-quiet" href="#/module/${MOD.id}">Back to the module</a></div></div>
      </div>
      <div class="qz-break">${byPart.map((b) => `<div class="stat"><b>${b.got}/${b.of}</b><span>${b.p.title}</span></div>`).join('')}</div>
      ${missed.length ? `<h2 style="margin-bottom:8px">Questions to review</h2><p class="muted">${missed.length} answers to look at again.</p><ol class="qz-review">${missed.map(([q, k]) => `<li><h4>${k + 1}. ${q.q}</h4><p class="yours">Your answer: ${qs.answers[k] != null ? q.options[qs.answers[k]] : 'skipped'}</p><p class="right">Correct: ${q.options[q.a]}</p><p>${q.why}</p></li>`).join('')}</ol>` : '<h2>A perfect score. Nothing to review.</h2>'}
    </div></main></div>`;
    const fg = $app.querySelector('.fg');
    gsap.to(fg, { strokeDashoffset: C * (1 - score / 50), duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1.4, ease: 'power3.out', delay: 0.2 });
    document.getElementById('qz-retry').addEventListener('click', () => { qs = { i: 0, answers: [] }; viewQuiz(); window.scrollTo(0, 0); });
  }

  /* ---------- Router ---------- */
  function route() {
    stages.forEach((s) => s.destroy()); stages = [];
    const h = location.hash.replace(/^#\/?/, '');
    if (h === 'curriculum') { if (!document.getElementById('curriculum')) viewHome(); document.getElementById('curriculum').scrollIntoView(); return; }
    const [a, b] = h.split('/');
    if (a === 'module') viewModule();
    else if (a === 'lesson') viewLesson(b);
    else if (a === 'quiz') viewQuiz();
    else viewHome();
    if (a) window.scrollTo(0, 0);
    document.title = (a === 'lesson' && T.find((t) => t.id === b) ? T.find((t) => t.id === b).title + ' | ' : '') + 'Tracewise: AI Engineering, step by step';
  }

  document.addEventListener('click', (e) => {
    const c = e.target.closest('.code-copy');
    if (c) {
      const code = c.closest('.code').querySelector('pre').innerText;
      navigator.clipboard && navigator.clipboard.writeText(code).then(() => { c.textContent = 'Copied'; setTimeout(() => (c.textContent = 'Copy'), 1400); });
    }
    if (e.target.closest('.menu-btn')) document.body.classList.toggle('side-open');
    else if (e.target.closest('.side a')) document.body.classList.remove('side-open');
  });
  window.addEventListener('hashchange', route);
  route();
})();
