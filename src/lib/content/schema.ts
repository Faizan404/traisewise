/**
 * Content schemas. Every YAML file under /content is parsed and checked against these
 * at build time, so malformed content fails the build instead of breaking a page.
 * Shared by the server loader and by scripts/validate-content.ts.
 */
import { z } from "zod";

const opValue = z.union([z.string(), z.number()]);
const opPatch = z.record(z.string(), opValue);

/** One visualizer operation, e.g. ["box", "s0", 172, 82, '"hi"', 120, 0] */
export const OpSchema = z
  .array(z.union([opValue, opPatch]))
  .min(1)
  .refine((op) => typeof op[0] === "string", "an op must start with its name");

export const StepSchema = z.object({
  line: z.union([z.number().int().positive(), z.tuple([z.number().int().positive(), z.number().int().positive()])]).optional(),
  say: z.string(),
  out: z.string().optional(),
  hl: z.string().optional(),
  wait: z.number().positive().optional(),
  do: z.array(OpSchema).optional(),
});

export const ScenarioSchema = z.object({
  name: z.string(),
  outJoin: z.string().optional(),
  code: z.string(),
  steps: z.array(StepSchema).min(1),
});

export const LevelSchema = z.enum(["Beginner", "Intermediate", "Advanced"]);

export const LessonSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string(),
  summary: z.string(),
  minutes: z.number().int().positive(),
  idea: z.string(),
  analogy: z.string().optional(),
  keyPoints: z.array(z.string()).optional(),
  viz: z.array(ScenarioSchema),
  behind: z.object({ text: z.string(), viz: z.array(ScenarioSchema) }).optional(),
  examples: z.array(
    z.object({
      title: z.string(),
      text: z.string().optional(),
      lang: z.string().optional(),
      file: z.string().optional(),
      code: z.string(),
      out: z.string().optional(),
    }),
  ),
  useCases: z.array(z.object({ title: z.string(), text: z.string() })),
  pitfalls: z.array(z.object({ bad: z.string(), good: z.string() })),
  exercises: z
    .array(
      z.object({
        title: z.string(),
        level: LevelSchema,
        q: z.string(),
        starter: z.string().optional(),
        hint: z.string(),
        solution: z.string(),
        out: z.string().optional(),
      }),
    )
    .min(1),
});

export const ModulesFileSchema = z.object({
  modules: z.array(
    z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      week: z.number().int().positive(),
      title: z.string(),
      live: z.boolean(),
      blurb: z.string(),
    }),
  ),
});

export const ModuleOutlineSchema = z.object({
  id: z.string(),
  groups: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      tier: z.number().int().positive(),
      blurb: z.string(),
      lessons: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1),
    }),
  ),
});

export const QuestionSchema = z.object({
  level: LevelSchema,
  q: z.string(),
  code: z.string().optional(),
  options: z.array(z.string()).length(4),
  answer: z.number().int().min(0).max(3),
  why: z.string(),
});

export const QuizSchema = z.object({
  passMark: z.number().int().positive(),
  minutes: z.number().int().positive(),
  parts: z.array(
    z.object({
      key: z.string(),
      title: z.string(),
      description: z.string(),
      questions: z.array(QuestionSchema).min(1),
    }),
  ),
});

export const HeroSchema = z.object({ scenario: ScenarioSchema });

export type Op = z.infer<typeof OpSchema>;
export type Step = z.infer<typeof StepSchema>;
export type Scenario = z.infer<typeof ScenarioSchema>;
export type Level = z.infer<typeof LevelSchema>;
export type Lesson = z.infer<typeof LessonSchema>;
export type ModuleMeta = z.infer<typeof ModulesFileSchema>["modules"][number];
export type ModuleOutline = z.infer<typeof ModuleOutlineSchema>;
export type Question = z.infer<typeof QuestionSchema>;
export type Quiz = z.infer<typeof QuizSchema>;
