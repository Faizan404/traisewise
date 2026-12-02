# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

Tracewise is an interactive site for learning AI engineering, released one module per week. Week 1, **Python Essentials for AI**, is live with 30 lessons and a 50-question interview. Weeks 2 to 4 (LLM Fundamentals, Generative AI, Agentic AI) are listed in `js/course.js` with `live: false`. They render greyscale as "Coming soon" and must stay unclickable until the module is built.

It is a static site: plain HTML, CSS and vanilla JS. GSAP loads from a CDN. There is no build step, no bundler and no npm dependencies.

## Commands

```bash
python3 -m http.server 8000          # serve locally, open http://localhost:8000
OVERLAP=1 node tools/validate.js .   # validate all lesson visualizations and quiz data
node --check js/content/<file>.js    # quick syntax check after editing content
```

Run the validator after every content change. It must report `issues 0`.

## Layout

- `index.html`: shell, fonts and script order. Content files must load after `course.js` and before `app.js`.
- `css/styles.css`: design tokens (`:root`) and all styles.
- `js/stage.js`: the visualizer engine (SVG + GSAP) and the `V` helpers.
- `js/highlight.js`: small Python syntax highlighter (`HL`).
- `js/course.js`: modules, lesson groups and `addTopics(groupId, [...])`.
- `js/content/*.js`: one file per lesson group (core, pythonic, async, pydantic, tooling, extras).
- `js/quiz-data.js`: `window.QUIZ = { course, scenario, interview }`.
- `js/app.js`: hash router (`#/`, `#/module/:id`, `#/lesson/:id`, `#/quiz`), views, localStorage progress (`tracewise-progress-v1`) and the quiz flow.

## Lesson recipe (keep every lesson to this shape)

```js
{ id, title, summary, minutes,
  idea,          // HTML: simple English, short sentences
  analogy,       // one everyday comparison
  keyPoints,     // 3-4 bullets
  viz,           // 1-4 scenarios: "Watch it run"
  behind: { text, viz },   // how Python does it internally, ideally with its own scenario
  examples,      // [{ title, text?, code, out?, lang?, file? }]
  useCases,      // real AI-engineering situations
  pitfalls,      // [{ bad, good }]
  exercises }    // 3 items: Beginner, Intermediate, Advanced, each with hint and solution
```

Writing style: plain, simple English. Short sentences, active voice, no jargon without explaining it. Examples should come from AI work (LLM calls, RAG, agents, tool calling).

## Visualization format

A scenario is `{ name, code, outJoin?, steps: [{ line, say, out?, hl?, do: [ops] }] }`, drawn on a **680 x 420** canvas.

- `['box'|'var'|'chip', id, x, y, label, w?, sub?]`, `['note', id, x, y, text]`, `['frame', id, x, y, w, h, title]`
- `['set', id, {label, x, y, w, h}]`, `['move', id, x, y]`, `['del', 'id1 id2']`
- `['link', from, to, label?, cls?]`, `['unlink', from, to]`, `['cls', 'ids', 'ok'|'err'|'warn'|'hl'|'dim'|'']`
- `step.hl` highlights nodes only for that step. `step.line` is a number or `[start, end]`.
- `outJoin: ''` or `' '` makes outputs build up on one line (for streaming) instead of one line per step.
- Steps are replayed from the start on every move, so ops must be valid in order. Never reference an id that does not exist yet.

## Gotchas

- Write Python code in content with the `R` tag (`String.raw`). Otherwise backslashes like `\d` and `\n` break.
- A literal `${` in Python code (for example `f"${cost}"`) is interpreted as a JS interpolation. Write it as `${"$"}{cost}`.
- `idea`, `say`, hints and quiz text are HTML. Escape `<` as `&lt;` there. `code` and `solution` fields are escaped automatically.
- Inline code styles are scoped by selector in `styles.css`. Do not reintroduce a broad `.qz code` or `.exercise code` rule, because it breaks the code blocks.
- GSAP tweens on SVG nodes use `smoothOrigin: false` and `clearProps: 'transform'`. Keep it that way, or nodes drift out of position.

## Quiz rules

Each module ends with 50 questions: 25 on the course, 10 real-world scenarios and 15 classic interview questions, each part ordered from beginner to advanced. Each question has `{ level, q, code?, options[4], a, why }`. A shuffle at the end of `quiz-data.js` spreads the correct answers across A to D. The pass mark is 35 of 50.

## Design rules

Keep the established identity: cool paper `#F3F5F8`, ink `#172031`, cobalt `#2E4FD9`, marigold `#F2B33D`, slate stage `#1B2332`. Fonts are Bricolage Grotesque (display), Atkinson Hyperlegible (body) and JetBrains Mono (code only, ligatures off). Avoid generic template chrome: no all-caps eyebrow labels, no decorative gradients, no identical card grids, and no motion that nobody triggered except the hero stage. The UI must be responsive, show keyboard focus, and respect `prefers-reduced-motion`.
