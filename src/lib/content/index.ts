/**
 * Content API for pages. Content lives in /content as YAML and is read from disk
 * on the server only. Each function is cached with "use cache", so every file is
 * read and validated once per build, and pages are prerendered as static HTML.
 *
 * Pages ask only for what they show: the sidebar uses the small lesson index,
 * a lesson page loads one lesson file, and the quiz loads only on its own route.
 */
import "server-only";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { readHero, readLesson, readModuleOutline, readModules, readQuiz } from "./read";
import type { Lesson, ModuleMeta, Quiz, Scenario } from "./schema";

export type { Lesson, ModuleMeta, Quiz, Question, Scenario, Level } from "./schema";

/** What lists, the sidebar and the overview need about a lesson. */
export interface LessonSummary {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  groupId: string;
  number: number;
  exercises: number;
  walkthroughs: number;
}

export interface LessonGroup {
  id: string;
  title: string;
  tier: number;
  blurb: string;
  lessonIds: string[];
}

export interface ModuleIndex {
  module: ModuleMeta;
  groups: LessonGroup[];
  lessons: LessonSummary[];
  totals: { lessons: number; exercises: number; walkthroughs: number; minutes: number; questions: number };
}

export async function getModules(): Promise<ModuleMeta[]> {
  "use cache";
  cacheLife("max");
  return readModules();
}

export async function getLiveModuleIds(): Promise<string[]> {
  return (await getModules()).filter((m) => m.live).map((m) => m.id);
}

/* Cached loaders return null for unknown ids; the exported getters turn that into a 404.
   notFound() is kept outside "use cache" scopes on purpose. */

async function loadModuleIndex(moduleId: string): Promise<ModuleIndex | null> {
  "use cache";
  cacheLife("max");
  const meta = (await getModules()).find((m) => m.id === moduleId && m.live);
  if (!meta) return null;
  const outline = await readModuleOutline(moduleId);
  const groups: LessonGroup[] = outline.groups.map((g) => ({ id: g.id, title: g.title, tier: g.tier, blurb: g.blurb, lessonIds: g.lessons }));
  const ordered = groups.flatMap((g) => g.lessonIds.map((id) => ({ id, groupId: g.id })));
  const [full, quiz] = await Promise.all([Promise.all(ordered.map(({ id }) => readLesson(moduleId, id))), readQuiz(moduleId)]);
  const lessons: LessonSummary[] = full.map((l, i) => ({
    id: l.id,
    title: l.title,
    summary: l.summary,
    minutes: l.minutes,
    groupId: ordered[i].groupId,
    number: i + 1,
    exercises: l.exercises.length,
    walkthroughs: l.viz.length + (l.behind?.viz.length ?? 0),
  }));
  const sum = (k: "minutes" | "exercises" | "walkthroughs") => lessons.reduce((a, l) => a + l[k], 0);
  return {
    module: meta,
    groups,
    lessons,
    totals: {
      lessons: lessons.length,
      exercises: sum("exercises"),
      walkthroughs: sum("walkthroughs"),
      minutes: sum("minutes"),
      questions: quiz.parts.reduce((a, p) => a + p.questions.length, 0),
    },
  };
}

async function loadLesson(moduleId: string, lessonId: string): Promise<Lesson | null> {
  "use cache";
  cacheLife("max");
  const index = await loadModuleIndex(moduleId);
  if (!index?.lessons.some((l) => l.id === lessonId)) return null;
  return readLesson(moduleId, lessonId);
}

async function loadQuiz(moduleId: string): Promise<Quiz | null> {
  "use cache";
  cacheLife("max");
  const live = (await getModules()).some((m) => m.id === moduleId && m.live);
  return live ? readQuiz(moduleId) : null;
}

/** Index of a live module (groups + lesson summaries). Unknown or "coming soon" modules 404. */
export async function getModuleIndex(moduleId: string): Promise<ModuleIndex> {
  return (await loadModuleIndex(moduleId)) ?? notFound();
}

export async function getLesson(moduleId: string, lessonId: string): Promise<Lesson> {
  return (await loadLesson(moduleId, lessonId)) ?? notFound();
}

export async function getQuiz(moduleId: string): Promise<Quiz> {
  return (await loadQuiz(moduleId)) ?? notFound();
}

export async function getHeroScenario(): Promise<Scenario> {
  "use cache";
  cacheLife("max");
  return readHero();
}
