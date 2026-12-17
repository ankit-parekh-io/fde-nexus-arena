// Content pack schema. The pack is generated from the learning repo by scripts/build-content.ts
// and is the only way game code reads learning content.
import { z } from "zod";

export const PILLAR_IDS = [
  "software_engineering",
  "data_ai_infra",
  "enterprise_security",
  "decomp_problem_solving",
  "client_diplomacy"
] as const;

export const Meter = z.object({ trust: z.number(), integrity: z.number(), velocity: z.number() });

export const LifecycleStage = z.object({
  id: z.string(),
  num: z.string(),
  title: z.string(),
  short: z.string(),
  tagline: z.string(),
  deliverable: z.string(),
  trap: z.string(),
  metric: z.string()
});

export const Pillar = z.object({
  id: z.enum(PILLAR_IDS),
  name: z.string(),
  description: z.string()
});

export const Rank = z.object({ name: z.string(), min: z.number().int().nonnegative() });

export const KnowledgeCheck = z.object({
  id: z.string(),
  question: z.string(),
  options: z.array(z.string()).min(2),
  answer: z.number().int().nonnegative(),
  explain: z.string()
}).refine(check => check.answer < check.options.length, "answer index is out of range");

// Lesson blocks stay close to the guide's own shapes. Only `check` is typed tightly,
// because missions turn checks into in-world choices.
export const LessonBlock = z.union([
  z.object({ type: z.literal("check") }).and(KnowledgeCheck),
  z.object({ type: z.enum(["p", "list", "steps", "table", "callout", "timeline", "diagram", "code"]) }).passthrough()
]);

export const Lesson = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  minutes: z.number().positive(),
  summary: z.string(),
  blocks: z.array(LessonBlock).min(1)
});

export const SimulationOption = z.object({
  id: z.string(),
  text: z.string(),
  impact: Meter.partial(),
  feedback: z.string()
});

export const SimulationStage = z.object({
  stageNumber: z.number().int().positive(),
  title: z.string(),
  dilemma: z.string(),
  options: z.array(SimulationOption).min(2)
});

export const Simulation = z.object({
  id: z.string(),
  title: z.string(),
  difficulty: z.string(),
  client: z.string(),
  stakes: z.string(),
  role: z.string(),
  background: z.string(),
  stages: z.array(SimulationStage).min(1),
  debrief: z.object({ lesson: z.string(), coreSkillsDemonstrated: z.array(z.string()) })
});

export const ContentPack = z.object({
  version: z.literal(1),
  source: z.object({ repo: z.string(), commit: z.string() }),
  lifecycle: z.array(LifecycleStage).length(5),
  pillars: z.array(Pillar).length(5),
  ranks: z.array(Rank).min(1),
  xp: z.record(z.string(), z.number()),
  meterStart: Meter,
  lessons: z.array(Lesson).min(1),
  simulations: z.array(Simulation).min(1)
}).superRefine((pack, ctx) => {
  const unique = (label: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) ctx.addIssue({ code: "custom", message: `duplicate ${label} id: ${id}` });
      seen.add(id);
    }
  };
  unique("lesson", pack.lessons.map(lesson => lesson.id));
  unique("simulation", pack.simulations.map(sim => sim.id));
  unique("check", pack.lessons.flatMap(lesson => lesson.blocks.flatMap(block => block.type === "check" ? [String(block.id)] : [])));
  const mins = pack.ranks.map(rank => rank.min);
  if (mins[0] !== 0 || mins.some((min, i) => i > 0 && min <= mins[i - 1])) {
    ctx.addIssue({ code: "custom", message: "ranks must start at 0 XP and increase" });
  }
});

export type ContentPack = z.infer<typeof ContentPack>;

// Levels for the five pillar buildings, written for the game from the learning repo's field guides.
// Each lesson names the guide sections it draws on, so the two can be kept in step.
export const PillarLesson = Lesson.extend({
  source: z.object({ guide: z.string(), sections: z.array(z.string()).min(1) })
});
export const PillarLessons = z.record(z.string(), z.array(PillarLesson).min(1));
export type PillarLesson = z.infer<typeof PillarLesson>;
export type Lesson = z.infer<typeof Lesson>;
export type Simulation = z.infer<typeof Simulation>;
export type LifecycleStage = z.infer<typeof LifecycleStage>;
export type Pillar = z.infer<typeof Pillar>;
export type Rank = z.infer<typeof Rank>;
export type Meter = z.infer<typeof Meter>;
