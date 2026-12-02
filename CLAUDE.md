# CLAUDE.md

Guidance for Claude Code when working in this repository.

## What this is

Tracewise is an interactive site for learning AI engineering, released one module per week. Week 1, **Python Essentials for AI**, is live with 30 lessons and a 50-question interview. Weeks 2 to 4 are listed in `content/modules.yaml` with `live: false`. They render greyscale as "Coming soon", have no pages, and must stay that way until the module is built.

Stack: Next.js 16 (App Router, TypeScript, Cache Components enabled), Redux Toolkit, GSAP, zod and yaml. This Next.js version differs from older ones. Read the docs in `node_modules/next/dist/docs/` before using an API you are unsure of.

## Commands

```bash
npm run dev                     # dev server
npm run build                   # runs the content validator first (prebuild), then prerenders all pages
npm run validate -- --overlap   # check content: schema, order, diagram ids/lines/canvas/overlaps, quiz spread
npm run lint && npm run typecheck
```

After every content change, run the validator. It must report `0 issue(s)`.

## Architecture rules

- **Content stays in `content/` as YAML, never in code.** Pages get it only through `src/lib/content/index.ts` (server-only, `"use cache"` + `cacheLife("max")`). `read.ts` holds the raw readers that the validator script shares. Every file is checked against `schema.ts`. Change the schema and the content together.
- Keep `notFound()` outside `"use cache"` functions. The cached loaders return `null`, and the exported getters turn that into a 404.
- Load only what a page needs: the sidebar and lists use `getModuleIndex` (summaries), a lesson page loads one lesson, and the quiz loads only on `/interview`.
- Pages are Server Components. Client code is limited to islands: `Stage`, `Sidebar`, `TopBar`, `Exercise`, `LessonEnd`, `Interview` and `components/progress.tsx`.
- **State is Redux Toolkit** (`src/store`): `progress` (per module), `quiz` (sessions in progress), `ui`, and `persist` (hydration flag). Saved data comes from localStorage after hydration. Components must read saved state through `useSaved(selector, fallback)` so their first client render matches the server HTML (React error #418 otherwise). Add new persisted actions to the matcher in `store/persistence.ts`.
- The visualizer is split in two: `lib/stage/model.ts` is pure (it applies ops and computes frames, and the validator reuses it), and `lib/stage/engine.ts` draws SVG and animates with GSAP. `components/stage/Stage.tsx` renders the shell and creates the engine in a layout effect.

## Lesson recipe (keep every lesson to this shape)

`id, title, summary, minutes, idea (HTML), analogy, keyPoints, viz (1-4 scenarios), behind {text, viz}, examples [{title, text?, code, out?, lang?, file?}], useCases, pitfalls [{bad, good}], exercises (3: Beginner, Intermediate, Advanced, each with hint and solution)`.

Writing style: plain, simple English. Short sentences, active voice, no jargon without explaining it. Examples should come from AI work (LLM calls, RAG, agents, tool calling).

## Visualization format

A scenario is `{name, code, outJoin?, steps: [{line, say, out?, hl?, wait?, do: [ops]}]}` on a **680 x 420** canvas.

- `[box|var|chip, id, x, y, label, w?, sub?]`, `[note, id, x, y, text]`, `[frame, id, x, y, w, h, title]`
- `[set, id, {label, x, y, w, h, sub, cls}]`, `[move, id, x, y]`, `[del, "id1 id2"]`
- `[link, from, to, label?, cls?]`, `[unlink, from, to]`, `[cls, "ids", ok|err|warn|hl|dim|""]`, `[clear]`
- `line` is a number or an increasing range `[start, end]`. Only one block can be highlighted.
- `outJoin: ""` or `" "` builds the output on one line (streaming).
- Steps replay from the start, so never reference an id before it exists.
- In YAML, quote labels that look like numbers or booleans (`"0.2"`, `"True"`) and code with `: ` or `#`.

## Gotchas

- `idea`, `say`, hints, use cases, pitfalls and quiz text are HTML. Escape `<` as `&lt;` there. `code` and `solution` are plain text and get highlighted automatically.
- Inline code styles are scoped by selector in `globals.css`. Do not add a broad `.qz code` or `.exercise code` rule, because it breaks code blocks.
- GSAP tweens on SVG nodes use `smoothOrigin: false` and `clearProps: "transform"`. Keep them, or nodes drift.
- With Cache Components, unknown slugs render the not-found page with `noindex` but an HTTP 200 (streaming). That is expected.

## Quiz rules

Each module ends with 50 questions in `quiz.yaml`: 25 course, 10 real-world scenarios and 15 classic interview questions, each part from beginner to advanced. Each question has `{level, q, code?, options[4], answer (0-3), why}`. Spread the correct answers across A to D (the validator checks this). The pass mark is in the file (35).

## Design rules

Keep the established identity: cool paper `#F3F5F8`, ink `#172031`, cobalt `#2E4FD9`, marigold `#F2B33D`, slate stage `#1B2332`. Fonts load through `next/font`: Bricolage Grotesque (display), Atkinson Hyperlegible (body) and JetBrains Mono (code only, ligatures off). No all-caps eyebrow labels, no decorative gradients, no identical card grids, and no motion that nobody triggered except the hero stage. The UI must be responsive, show keyboard focus, and respect `prefers-reduced-motion`.
