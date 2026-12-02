# Tracewise: AI Engineering, step by step

Interactive, visual lessons for people becoming AI engineers.
Week 1, **Python Essentials for AI**, is live: 30 lessons, 95 GSAP walkthroughs and a 50-question mock interview.
Weeks 2 to 4 (LLM Fundamentals, Generative AI, Agentic AI) are shown as "coming soon".

## Run it

It is a static site with no build step. Serve the folder with any static server:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Progress (completed lessons, best interview score) is saved in the browser's localStorage.

## Structure

```
index.html            page shell, fonts, GSAP (CDN)
css/styles.css        design tokens and all styles
js/stage.js           the step-by-step visualizer engine (SVG + GSAP)
js/highlight.js       small Python syntax highlighter
js/course.js          modules, lesson groups, addTopics()
js/content/*.js       lesson content, one file per group
js/quiz-data.js       the 50 interview questions
js/app.js             router, views, progress, quiz
tools/validate.js     checks every visualization (missing ids, bad lines, overflow, overlaps)
```

## Writing a visualization

Each lesson has `viz` (and `behind.viz`) scenarios. A scenario has `code` and `steps`.
Each step highlights a code `line`, shows a caption (`say`), may print output (`out`), and applies
operations (`do`) to a 680 x 420 canvas:

```js
{ line: 2, say: 'Python adds an item.', out: "['a', 'b']", do: [
  ['box', 'id', x, y, 'label'],        // value box (also 'var', 'chip', 'note', 'frame')
  ['link', 'fromId', 'toId', 'label'], // arrow
  ['set', 'id', { label: 'new' }],     // update; also 'move', 'del', 'cls' (ok|err|warn|hl|dim)
] }
```

The engine replays steps from the start, so going backwards always works. After editing content, run:

```bash
OVERLAP=1 node tools/validate.js .
```
