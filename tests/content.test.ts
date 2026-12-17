import { describe, expect, it } from "vitest";
import raw from "../src/content/content-pack.json";
import { buildPack } from "../src/content/adapters/index.ts";
import { ContentPack } from "../src/content/schema.ts";

describe("committed content pack", () => {
  const pack = ContentPack.parse(raw);

  it("covers the guide's orientation, simulations and lifecycle", () => {
    expect(pack.lessons.length).toBeGreaterThanOrEqual(13);
    expect(pack.simulations.length).toBeGreaterThanOrEqual(4);
    expect(pack.lifecycle.map(stage => stage.id)).toEqual(["embed", "decompose", "prototype", "harden", "feedback"]);
  });

  it("keeps every knowledge check answerable", () => {
    const checks = pack.lessons.flatMap(lesson => lesson.blocks.filter(block => block.type === "check"));
    expect(checks.length).toBeGreaterThan(0);
  });

  it("gives every simulation option a meter impact", () => {
    for (const sim of pack.simulations) for (const stage of sim.stages) for (const option of stage.options) {
      expect(Object.keys(option.impact).length, `${sim.id}/${option.id}`).toBeGreaterThan(0);
    }
  });
});

describe("adapters", () => {
  const modules = {
    lifecycle: ["embed", "decompose", "prototype", "harden", "feedback"].map((id, i) => ({
      id, num: `0${i + 1}`, title: id, short: id, tagline: "t", deliverable: "d", trap: "x", metric: "m", color: "var(--blue)"
    })),
    pillars: ["software_engineering", "data_ai_infra", "enterprise_security", "decomp_problem_solving", "client_diplomacy"]
      .map(id => ({ id, name: id, description: "d", weight: 20 })),
    ranks: [{ name: "Recruit", min: 0 }, { name: "Field Associate", min: 300 }],
    xp: { lesson: 25 },
    meterStart: { trust: 70, integrity: 85, velocity: 80 },
    lessons: [{ id: "o1", slug: "s", title: "T", minutes: 5, summary: "S", extra: true,
      blocks: [{ type: "p", text: "hi" }, { type: "check", id: "c1", question: "Q", options: ["a", "b"], answer: 1, explain: "e" }] }],
    simulations: [{ id: "sim", title: "T", difficulty: "Advanced", client: "c", stakes: "s", role: "r", background: "b", companyStyle: "x",
      stages: [{ stageNumber: 1, title: "t", dilemma: "d", options: [
        { id: "a", text: "a", impact: { trust: 1 }, feedback: "f" },
        { id: "b", text: "b", impact: { trust: -1 }, feedback: "f" }] }],
      debrief: { lesson: "l", coreSkillsDemonstrated: ["s"] } }]
  };
  const source = { repo: "r", commit: "abc" };

  it("drops presentation-only fields and validates", () => {
    const pack = buildPack(modules, source);
    expect(pack.lifecycle[0]).not.toHaveProperty("color");
    expect(pack.pillars[0]).not.toHaveProperty("weight");
    expect(pack.lessons[0]).not.toHaveProperty("extra");
    expect(ContentPack.safeParse(pack).success).toBe(true);
  });

  it("rejects a check whose answer is out of range", () => {
    const broken = structuredClone(modules);
    (broken.lessons[0].blocks[1] as { answer: number }).answer = 5;
    expect(ContentPack.safeParse(buildPack(broken, source)).success).toBe(false);
  });

  it("rejects duplicate lesson ids", () => {
    const broken = { ...modules, lessons: [modules.lessons[0], modules.lessons[0]] };
    expect(ContentPack.safeParse(buildPack(broken, source)).success).toBe(false);
  });
});

describe("Arena knowledge-check presentation", () => {
  it("balances all 66 playable correct answer positions", async () => {
    const { pillarLessons } = await import("../src/content/index.ts");
    const lessons = [...ContentPack.parse(raw).lessons.filter(l => l.id !== "o5"), ...Object.values(pillarLessons).flat()];
    const checks = lessons.flatMap(l => l.blocks.filter(b => b.type === "check"));
    expect(lessons).toHaveLength(37);
    expect(checks).toHaveLength(66);
    expect(new Set(checks.map(c => c.id)).size).toBe(66);
    const positions = [0, 0, 0, 0];
    for (const c of checks) {
      const i = Number(c.answer);
      expect(c.options).toHaveLength(4);
      expect(Number.isInteger(i) && i >= 0 && i < 4).toBe(true);
      positions[i] = positions[i]! + 1;
    }
    expect(positions).toEqual([17, 17, 16, 16]);
  });
  it("preserves correct text and distractors for an adapted orientation check", async () => {
    const { adaptLessons } = await import("../src/content/adapters/index.ts");
    const original = { type: "check", id: "o1-c1", question: "Q", options: ["a", "b", "c", "d"], answer: 1, explain: "e" };
    const result = adaptLessons([{ id: "o1", slug: "s", title: "T", minutes: 5, summary: "S", blocks: [original] }])[0]!;
    const block = (result.blocks as typeof original[])[0]!;
    expect(block.id).toBe(original.id);
    expect(block.options[block.answer]).toBe("b");
    expect([...block.options].sort()).toEqual(["a", "b", "c", "d"]);
    expect(original.options).toEqual(["a", "b", "c", "d"]);
    expect(original.answer).toBe(1);
  });
});

describe("L4 editorial review contract", () => {
  it("keeps the playable lesson and check IDs and XP economy", async () => {
    const { pillarLessons } = await import("../src/content/index.ts");
    const pack = ContentPack.parse(raw);
    const lessons = [...pack.lessons.filter(l => l.id !== "o5"), ...Object.values(pillarLessons).flat()];
    expect(lessons.map(l => l.id)).toEqual(["o1","o2","o3","o4","o6","o13","o7","o8","o9","o10","o12","o11","sw1","sw2","sw3","sw4","sw5","da1","da2","da3","da4","da5","se1","se2","se3","se4","se5","de1","de2","de3","de4","de5","cl1","cl2","cl3","cl4","cl5"]);
    const checks = lessons.flatMap(l => l.blocks.filter(b => b.type === "check"));
    expect(checks.map(c => c.id)).toEqual(["o1-c1","o2-c1","o3-c1","o4-c1","o6-c1","o13-c1","o7-c1","o8-c1","o8-c2","o9-c1","o9-c2","o10-c1","o10-c2","o12-c1","o12-c2","o11-c1","sw1-c1","sw1-c2","sw2-c1","sw2-c2","sw3-c1","sw3-c2","sw4-c1","sw4-c2","sw5-c1","sw5-c2","da1-c1","da1-c2","da2-c1","da2-c2","da3-c1","da3-c2","da4-c1","da4-c2","da5-c1","da5-c2","se1-c1","se1-c2","se2-c1","se2-c2","se3-c1","se3-c2","se4-c1","se4-c2","se5-c1","se5-c2","de1-c1","de1-c2","de2-c1","de2-c2","de3-c1","de3-c2","de4-c1","de4-c2","de5-c1","de5-c2","cl1-c1","cl1-c2","cl2-c1","cl2-c2","cl3-c1","cl3-c2","cl4-c1","cl4-c2","cl5-c1","cl5-c2"]);
    for (const c of checks) {
      expect(c.options).toHaveLength(4);
      expect(new Set(c.options).size).toBe(4);
      expect(String(c.explain).trim()).not.toBe("");
    }
    expect(lessons.length * pack.xp.lesson! + checks.length * pack.xp.check!).toBe(1585);
  });
  it("rejects stale upstream wording for a reviewed lesson", async () => {
    const { applyArenaEditorialReview } = await import("../src/content/adapters/editorial-review.ts");
    expect(() => applyArenaEditorialReview({ id: "o1", slug: "what-is-an-fde", blocks: [] })).toThrow(/source drift/);
  });
});
