/**
 * Plain file readers for /content. No caching and no Next.js imports, so the
 * validation script (scripts/validate-content.ts) can use them directly.
 * Pages should import from ./index instead, which adds caching.
 */
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import YAML from "yaml";
import type { z } from "zod";
import {
  HeroSchema,
  LessonSchema,
  ModuleOutlineSchema,
  ModulesFileSchema,
  QuizSchema,
  type Lesson,
  type ModuleMeta,
  type ModuleOutline,
  type Quiz,
  type Scenario,
} from "./schema";

export const CONTENT_DIR = path.join(process.cwd(), "content");

async function readYaml<S extends z.ZodType>(schema: S, ...parts: string[]): Promise<z.infer<S>> {
  const file = path.join(CONTENT_DIR, ...parts);
  const raw = await readFile(file, "utf8");
  const result = schema.safeParse(YAML.parse(raw));
  if (!result.success) {
    const where = path.relative(process.cwd(), file);
    const detail = result.error.issues.map((i) => `  ${i.path.join(".") || "(root)"}: ${i.message}`).join("\n");
    throw new Error(`Invalid content in ${where}\n${detail}`);
  }
  return result.data;
}

export async function readModules(): Promise<ModuleMeta[]> {
  return (await readYaml(ModulesFileSchema, "modules.yaml")).modules;
}

export async function readModuleOutline(moduleId: string): Promise<ModuleOutline> {
  const outline = await readYaml(ModuleOutlineSchema, moduleId, "module.yaml");
  if (outline.id !== moduleId) throw new Error(`content/${moduleId}/module.yaml has id "${outline.id}"`);
  return outline;
}

export async function readLesson(moduleId: string, lessonId: string): Promise<Lesson> {
  const lesson = await readYaml(LessonSchema, moduleId, "lessons", `${lessonId}.yaml`);
  if (lesson.id !== lessonId) throw new Error(`content/${moduleId}/lessons/${lessonId}.yaml has id "${lesson.id}"`);
  return lesson;
}

export async function listLessonFiles(moduleId: string): Promise<string[]> {
  const files = await readdir(path.join(CONTENT_DIR, moduleId, "lessons"));
  return files.filter((f) => f.endsWith(".yaml")).map((f) => f.replace(/\.yaml$/, ""));
}

export async function readQuiz(moduleId: string): Promise<Quiz> {
  return readYaml(QuizSchema, moduleId, "quiz.yaml");
}

export async function readHero(): Promise<Scenario> {
  return (await readYaml(HeroSchema, "site", "hero.yaml")).scenario;
}
