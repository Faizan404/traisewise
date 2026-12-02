/**
 * Validates everything under /content:
 *   - every file matches its schema (same readers the app uses)
 *   - module outlines list each lesson file exactly once
 *   - visualizations: unknown ids, code lines out of range, nodes off the 680x420 canvas,
 *     and (with --overlap) nodes drawn on top of each other
 *   - quiz answers spread across A-D
 * Usage: npm run validate        (add -- --overlap for the overlap check)
 */
import { listLessonFiles, readHero, readLesson, readModuleOutline, readModules, readQuiz } from "../src/lib/content/read";
import type { Scenario } from "../src/lib/content/schema";
import { applyOp, CANVAS, lineRange, noteH, noteW, type Scene } from "../src/lib/stage/model";

const checkOverlap = process.argv.includes("--overlap");
const issues: string[] = [];
const issue = (msg: string) => issues.push(msg);

function checkScenario(where: string, sc: Scenario) {
  const nLines = sc.code.replace(/\n$/, "").split("\n").length;
  const scene: Scene = { n: {}, l: {} };
  const seenOverlap = new Set<string>();
  sc.steps.forEach((step, si) => {
    const tag = `${where} / ${sc.name} / step ${si + 1}`;
    for (const op of step.do ?? []) applyOp(scene, op, (m) => issue(`${tag}: ${m}`));
    const range = lineRange(step.line);
    if (range && (range[0] < 1 || range[1] > nLines || range[0] > range[1])) issue(`${tag}: line ${range.join("-")} outside 1-${nLines}`);
    for (const id of (step.hl ?? "").split(" ").filter(Boolean)) if (!scene.n[id]) issue(`${tag}: hl "${id}" does not exist`);

    const nodes = Object.values(scene.n);
    const width = (n: (typeof nodes)[number]) => (n.k === "note" ? noteW(n.label) : n.w);
    const height = (n: (typeof nodes)[number]) => (n.k === "note" ? noteH(n.label) : n.h);
    for (const n of nodes) {
      const right = n.x + width(n);
      if (n.x < 0 || n.y < 0 || right > CANVAS.w || n.y > CANVAS.h - 10) issue(`${tag}: "${n.id}" is off the canvas (x ${Math.round(n.x)}-${Math.round(right)}, y ${n.y})`);
    }
    if (!checkOverlap) return;
    const solid = nodes.filter((n) => n.k !== "frame");
    for (let i = 0; i < solid.length; i++)
      for (let j = i + 1; j < solid.length; j++) {
        const a = solid[i], b = solid[j];
        const hit = a.x < b.x + width(b) - 2 && b.x < a.x + width(a) - 2 && a.y < b.y + height(b) - 2 && b.y < a.y + height(a) - 2;
        const key = `${a.id}/${b.id}`;
        if (hit && !seenOverlap.has(key)) {
          seenOverlap.add(key);
          issue(`${tag}: "${a.id}" overlaps "${b.id}"`);
        }
      }
  });
}

async function main() {
  let lessons = 0, scenarios = 0, questions = 0;
  const modules = await readModules();
  checkScenario("site/hero", await readHero());
  for (const m of modules.filter((x) => x.live)) {
    const outline = await readModuleOutline(m.id);
    const listed = outline.groups.flatMap((g) => g.lessons);
    const files = await listLessonFiles(m.id);
    for (const id of new Set(listed.filter((id, i) => listed.indexOf(id) !== i))) issue(`${m.id}/module.yaml: "${id}" is listed twice`);
    for (const id of files) if (!listed.includes(id)) issue(`${m.id}/lessons/${id}.yaml is not listed in module.yaml`);
    for (const id of listed) {
      if (!files.includes(id)) { issue(`${m.id}/module.yaml lists "${id}" but there is no lesson file`); continue; }
      const lesson = await readLesson(m.id, id);
      lessons++;
      for (const sc of [...lesson.viz, ...(lesson.behind?.viz ?? [])]) { scenarios++; checkScenario(`${m.id}/${id}`, sc); }
      const levels = lesson.exercises.map((e) => e.level);
      if (levels.length !== 3) issue(`${m.id}/${id}: has ${levels.length} exercises (expected 3)`);
    }
    const quiz = await readQuiz(m.id);
    const all = quiz.parts.flatMap((p) => p.questions);
    questions += all.length;
    const spread = [0, 1, 2, 3].map((k) => all.filter((q) => q.answer === k).length);
    if (Math.min(...spread) < all.length * 0.12) issue(`${m.id}/quiz.yaml: answers are bunched (A-D: ${spread.join("/")})`);
    if (quiz.passMark > all.length) issue(`${m.id}/quiz.yaml: passMark ${quiz.passMark} is above ${all.length} questions`);
  }
  for (const msg of issues) console.log(msg);
  console.log(`\n${modules.length} modules, ${lessons} lessons, ${scenarios} walkthroughs, ${questions} questions: ${issues.length} issue(s)`);
  process.exit(issues.length ? 1 : 0);
}

main().catch((e: Error) => {
  console.error(e.message);
  process.exit(1);
});
