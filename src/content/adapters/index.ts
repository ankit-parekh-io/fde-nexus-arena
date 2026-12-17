import { applyArenaEditorialReview } from "./editorial-review.ts";
// Pure mappings from the learning repo's modules to content-pack fields.
// They pick the fields the game uses and drop presentation-only ones (colors, SVG hints).

type Raw = Record<string, unknown>;
const pick = <T extends Raw, K extends keyof T>(source: T, keys: readonly K[]) =>
  Object.fromEntries(keys.map(key => [key, source[key]])) as Pick<T, K>;

export function adaptLifecycle(stages: readonly Raw[]) {
  return stages.map(stage => pick(stage, ["id", "num", "title", "short", "tagline", "deliverable", "trap", "metric"] as const));
}

export function adaptPillars(pillars: readonly Raw[]) {
  return pillars.map(pillar => pick(pillar, ["id", "name", "description"] as const));
}

// Arena-only answer presentation: stable IDs retain canonical correct text.
const ORIENTATION_ANSWER_POSITIONS: Readonly<Record<string, number>> = {
  "o1-c1": 1,
  "o2-c1": 1,
  "o3-c1": 1,
  "o4-c1": 0,
  "o6-c1": 0,
  "o13-c1": 0,
  "o7-c1": 0,
  "o8-c1": 3,
  "o8-c2": 2,
  "o9-c1": 3,
  "o9-c2": 0,
  "o10-c1": 0,
  "o10-c2": 3,
  "o12-c1": 2,
  "o12-c2": 3,
  "o11-c1": 1
};
export function adaptLessons(lessons: readonly Raw[]) {
  return lessons.map(lesson => {
    const adapted = pick(lesson, ["id", "slug", "title", "minutes", "summary", "blocks"] as const);
    if (!Array.isArray(adapted.blocks)) return adapted;
    const blocks = adapted.blocks.map((item: unknown) => {
      if (!item || typeof item !== "object") return item;
      const block = item as Raw;
      if (block.type !== "check" || typeof block.id !== "string" || !Object.hasOwn(ORIENTATION_ANSWER_POSITIONS, block.id)) return item;
      const target = ORIENTATION_ANSWER_POSITIONS[block.id]!;
      const answer = block.answer;
      if (!Array.isArray(block.options) || typeof answer !== "number" || !Number.isInteger(answer) || answer < 0 || answer >= block.options.length || target >= block.options.length) return item;
      const options = [...block.options];
      [options[answer], options[target]] = [options[target], options[answer]];
      return { ...block, options, answer: target };
    });
    return applyArenaEditorialReview({ ...adapted, blocks });
  });
}

export function adaptSimulations(simulations: readonly Raw[]) {
  return simulations.map(sim => ({
    ...pick(sim, ["id", "title", "difficulty", "client", "stakes", "role", "background", "debrief"] as const),
    stages: (sim.stages as Raw[]).map(stage => ({
      ...pick(stage, ["stageNumber", "title", "dilemma"] as const),
      options: (stage.options as Raw[]).map(option => pick(option, ["id", "text", "impact", "feedback"] as const))
    }))
  }));
}

export type LearningModules = {
  lifecycle: readonly Raw[];
  pillars: readonly Raw[];
  ranks: readonly Raw[];
  xp: Record<string, number>;
  meterStart: Raw;
  lessons: readonly Raw[];
  simulations: readonly Raw[];
};

export function buildPack(modules: LearningModules, source: { repo: string; commit: string }) {
  return {
    version: 1 as const,
    source,
    lifecycle: adaptLifecycle(modules.lifecycle),
    pillars: adaptPillars(modules.pillars),
    ranks: modules.ranks.map(rank => pick(rank, ["name", "min"] as const)),
    xp: { ...modules.xp },
    meterStart: { ...modules.meterStart },
    lessons: adaptLessons(modules.lessons),
    simulations: adaptSimulations(modules.simulations)
  };
}
