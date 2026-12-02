# Tracewise: AI Engineering, step by step

Interactive, visual lessons for people becoming AI engineers.
Week 1, **Python Essentials for AI**, is live: 30 lessons, 95 GSAP walkthroughs and a 50-question mock interview.
Weeks 2 to 4 (LLM Fundamentals, Generative AI, Agentic AI) are shown as "coming soon".

Built with Next.js (App Router, TypeScript), Redux Toolkit and GSAP. Content lives in YAML files under `content/`, separate from the code.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # validates content, then prerenders every page as static HTML
npm start
```

Other scripts: `npm run validate` (add `-- --overlap` to also check for overlapping diagram nodes), `npm run lint`, `npm run typecheck`.

## How it is organised

```
content/                         all course content (YAML), no code
  modules.yaml                   the weekly modules; live: false shows "Coming soon"
  site/hero.yaml                 the home page animation
  python-essentials/
    module.yaml                  lesson groups (tiers) and lesson order
    lessons/<lesson-id>.yaml     one file per lesson
    quiz.yaml                    the module interview
scripts/validate-content.ts      schema, ordering, diagram and quiz checks (runs before every build)
src/
  app/                           routes: /, /modules/[moduleId], .../lessons/[lessonId], .../interview
  lib/content/                   schema.ts (zod), read.ts (YAML readers), index.ts (cached, server-only API)
  lib/stage/                     model.ts (pure scene model), engine.ts (SVG + GSAP renderer)
  lib/highlight.ts               small Python highlighter
  components/                    Stage, CodeBlock, Sidebar, Interview, progress islands...
  store/                         Redux Toolkit: progress, quiz and ui slices, localStorage persistence
```

**Content flow.** Pages call `src/lib/content` on the server. Each file is read, checked against its zod schema and cached with `"use cache"`. Every lesson is prerendered at build time, so content never ends up in the JavaScript bundle. A page loads only what it shows: one lesson file per lesson page, and the quiz only on the interview page.

**State.** Redux Toolkit holds per-module progress (finished lessons, last lesson, best interview score), any interview in progress (so "Save and leave" really resumes), and UI state (the mobile sidebar). A listener middleware saves progress and the interview to localStorage. The store starts empty on the server and loads the saved data after the page hydrates.

## Adding a lesson

1. Create `content/<module>/lessons/<id>.yaml` (copy an existing lesson for the shape).
2. Add the id to a group in `content/<module>/module.yaml`.
3. Run `npm run validate -- --overlap`.

A visualization step looks like this, drawn on a 680 x 420 canvas:

```yaml
- line: 2
  say: Python adds an item.
  out: "['a', 'b']"
  do:
    - [box, id, 172, 82, '"hi"']   # also var, chip, note, frame
    - [link, fromId, toId, label]
    - [set, id, {label: new}]      # also move, del, cls (ok|err|warn|hl|dim)
```
