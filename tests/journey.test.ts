import { describe, expect, it } from "vitest";
import { content, pillarLessons } from "../src/content/index.ts";
import {
  ARENA_RANKS, awardedXp, checksForLevel, maximumArenaXp, completeLevel, JOURNEY_KEY, levelState, loadJourney, newJourney, nextLevel, rankFor, scoreLevel, totalXp,
  writeJourney, zoneState, type Journey
} from "../src/journey/progress.ts";
import { checkCount, levelScript } from "../src/journey/script.ts";
import { lessonById, zones } from "../src/journey/zones.ts";
import { isActiveAnswer, keyboardAnswerIndex } from "../src/journey/interaction.ts";

const orientation = zones[0]!;
const memory = () => {
  const data = new Map<string, string>();
  return { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => void data.set(key, value), data };
};
const clearAll = (journey: Journey, ids: readonly string[]) =>
  ids.reduce((j, id) => {
    const checks = checksForLevel(id)!;
    return completeLevel(j, id, { checks, firstTry: checks });
  }, journey);

const pillars = zones.slice(1);

describe("zones", () => {
  it("makes every Orientation lesson but the site guide a level, in the site's order", () => {
    expect(orientation.levels).toEqual(content.lessons.map(l => l.id).filter(id => id !== "o5"));
    expect(orientation.levels[0]).toBe("o1");
  });

  it("gives each of the five pillar buildings its own levels from the field guides", () => {
    expect(pillars.map(zone => zone.id)).toEqual(["software", "data", "security", "decomp", "client"]);
    for (const zone of pillars) {
      expect(zone.levels.length, zone.id).toBeGreaterThanOrEqual(5);
      expect(zone.requires, zone.id).toBe("orientation");
      for (const id of zone.levels) expect(pillarLessons[zone.id]!.find(lesson => lesson.id === id)?.source.guide, id).toMatch(/\.md$/);
    }
    const ids = zones.flatMap(zone => zone.levels);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("only uses lessons that exist, and every level has a checkpoint", () => {
    for (const zone of zones) for (const id of zone.levels) {
      const lesson = lessonById.get(id);
      expect(lesson, id).toBeDefined();
      expect(checkCount(levelScript(lesson!)), id).toBeGreaterThan(0);
    }
  });
});

describe("unlocking", () => {
  it("opens only the first level of the first zone at the start", () => {
    const journey = newJourney();
    expect(orientation.levels.map(id => levelState(journey, orientation, id))).toEqual(
      orientation.levels.map((_, i) => (i === 0 ? "open" : "locked")));
    expect(nextLevel(journey)).toEqual({ zone: orientation, lessonId: "o1" });
  });

  it("opens the next level when one is cleared", () => {
    const journey = completeLevel(newJourney(), "o1", { checks: 1, firstTry: 1 });
    expect(levelState(journey, orientation, "o1")).toBe("cleared");
    expect(levelState(journey, orientation, orientation.levels[1]!)).toBe("open");
    expect(levelState(journey, orientation, orientation.levels[2]!)).toBe("locked");
  });

  it("keeps every pillar building locked until Orientation is cleared", () => {
    const almost = clearAll(newJourney(), orientation.levels.slice(0, -1));
    expect(pillars.every(zone => zoneState(almost, zone) === "locked")).toBe(true);
    expect(levelState(almost, pillars[0]!, pillars[0]!.levels[0]!)).toBe("locked");
  });

  it("opens all five pillar buildings at once when Orientation is cleared", () => {
    const done = clearAll(newJourney(), orientation.levels);
    expect(zoneState(done, orientation)).toBe("cleared");
    expect(pillars.map(zone => zoneState(done, zone))).toEqual(pillars.map(() => "open"));
    expect(pillars.map(zone => levelState(done, zone, zone.levels[0]!))).toEqual(pillars.map(() => "open"));
    expect(nextLevel(done)).toEqual({ zone: pillars[0], lessonId: pillars[0]!.levels[0] });
  });

  it("clears a pillar building independently of the others", () => {
    const security = pillars.find(zone => zone.id === "security")!;
    const done = clearAll(clearAll(newJourney(), orientation.levels), security.levels);
    expect(zoneState(done, security)).toBe("cleared");
    expect(pillars.filter(zone => zone !== security).every(zone => zoneState(done, zone) === "open")).toBe(true);
  });

  it("returns no next level once every building is cleared", () => {
    expect(nextLevel(clearAll(newJourney(), zones.flatMap(zone => zone.levels)))).toBeNull();
  });
});

describe("scoring", () => {
  it("gives stars for checkpoints answered on the first try", () => {
    expect(scoreLevel({ checks: 2, firstTry: 2 }).stars).toBe(3);
    expect(scoreLevel({ checks: 2, firstTry: 1 }).stars).toBe(2);
    expect(scoreLevel({ checks: 2, firstTry: 0 }).stars).toBe(1);
    expect(scoreLevel({ checks: 1, firstTry: 1 }).xp).toBe(content.xp.lesson! + content.xp.check!);
  });

  it("keeps the best result on replay, so replaying never adds XP twice", () => {
    let journey = completeLevel(newJourney(), "o1", { checks: 1, firstTry: 1 });
    const best = totalXp(journey);
    journey = completeLevel(journey, "o1", { checks: 1, firstTry: 0 });
    expect(journey.levels.o1).toEqual({ stars: 3, xp: best });
    expect(totalXp(journey)).toBe(best);
  });

  it("finds the rank for an XP total", () => {
    expect(rankFor(0).current.name).toBe(content.ranks[0]!.name);
    expect(rankFor(10_000).next).toBeUndefined();
  });
});

describe("save", () => {
  it("round-trips a journey and backs up an unreadable one", () => {
    const storage = memory();
    const journey = { ...completeLevel(newJourney(), "o1", { checks: 1, firstTry: 1 }), profile: { name: "Ada", background: "new" as const, target: "undecided" as const } };
    writeJourney(storage, journey);
    expect(loadJourney(storage)).toEqual(journey);
    storage.setItem(JOURNEY_KEY, "{not json");
    expect(loadJourney(storage)).toEqual(newJourney());
    expect(storage.data.get(`${JOURNEY_KEY}:corrupt`)).toBe("{not json");
  });

  it("reads saves from before the theme setting as following the device", () => {
    const storage = memory();
    storage.setItem(JOURNEY_KEY, JSON.stringify({ version: 1, profile: null, levels: {}, settings: { reducedMotion: true } }));
    expect(loadJourney(storage).settings).toEqual({ reducedMotion: true, theme: "system" });
  });
});

describe("bot script", () => {
  it("opens with the lesson summary and keeps the lesson's checks in order", () => {
    const lesson = lessonById.get("o1")!;
    const script = levelScript(lesson);
    expect(script[0]).toEqual({ kind: "say", text: lesson.summary });
    const checks = lesson.blocks.filter(b => b.type === "check");
    expect(script.filter(s => s.kind === "check").map(s => s.kind === "check" && s.check.id)).toEqual(checks.map(c => "id" in c && c.id));
  });

  it("drops diagrams the game cannot draw instead of faking them", () => {
    const all = content.lessons.flatMap(levelScript);
    for (const step of all) if (step.kind === "diagram") expect(["lifecycle", "pillars"]).toContain(step.name);
  });

  it("turns every pillar lesson block into a step, including code examples", () => {
    for (const lesson of Object.values(pillarLessons).flat()) {
      expect(levelScript(lesson), lesson.id).toHaveLength(lesson.blocks.length + 1);
      expect(checkCount(levelScript(lesson)), lesson.id).toBe(2);
    }
    expect(levelScript(lessonById.get("sw2")!).some(step => step.kind === "code" && step.text.includes("by_id"))).toBe(true);
  });
});


describe("L1 progression integrity", () => {
  it("completes all 37 levels through legal transitions, checks all 66 questions and reaches every rank threshold", () => {
    let journey = newJourney();
    let checks = 0;
    const visited = new Set<string>();
    for (const zone of zones) for (const id of zone.levels) {
      expect(levelState(journey, zone, id)).toBe("open");
      const count = checksForLevel(id)!;
      checks += count;
      journey = completeLevel(journey, id, { checks: count, firstTry: count });
      expect(levelState(journey, zone, id)).toBe("cleared");
      visited.add(id);
    }
    expect(visited.size).toBe(37);
    expect(checks).toBe(66);
    expect(maximumArenaXp()).toBe(1585);
    expect(totalXp(journey)).toBe(maximumArenaXp());
    expect(nextLevel(journey)).toBeNull();
    expect(zones.every(zone => zoneState(journey, zone) === "cleared")).toBe(true);
    for (const [index, rank] of ARENA_RANKS.entries()) {
      expect(rank.min).toBeLessThanOrEqual(totalXp(journey));
      expect(rankFor(rank.min).current.name).toBe(rank.name);
      if (index > 0) expect(rankFor(rank.min - 1).current.name).toBe(ARENA_RANKS[index - 1]!.name);
    }
    expect(rankFor(totalXp(journey)).current.name).toBe("Field CTO");
    const storage = memory();
    writeJourney(storage, journey);
    expect(loadJourney(storage)).toEqual(journey);
  });
  it("rejects unknown, locked, and mismatched lesson completions and invalid scores", () => {
    const fresh = newJourney();
    expect(levelState(fresh, orientation, "unknown")).toBe("locked");
    for (const id of ["unknown", orientation.levels[1]!, pillars[0]!.levels[0]!]) {
      expect(() => completeLevel(fresh, id, { checks: 1, firstTry: 1 })).toThrow(RangeError);
    }
    expect(() => completeLevel(fresh, "o1", { checks: 2, firstTry: 1 })).toThrow(RangeError);
    for (const result of [{ checks: 1, firstTry: 2 }, { checks: 1, firstTry: -1 }, { checks: 1, firstTry: 0.5 }, { checks: -1, firstTry: 0 }]) {
      expect(() => scoreLevel(result)).toThrow(RangeError);
    }
    expect(fresh.levels).toEqual({});
  });
  it("awards only incremental XP on improving, identical and worse replays", () => {
    const fresh = newJourney();
    const low = completeLevel(fresh, "o1", { checks: 1, firstTry: 0 });
    const high = completeLevel(low, "o1", { checks: 1, firstTry: 1 });
    const replay = completeLevel(high, "o1", { checks: 1, firstTry: 1 });
    const worse = completeLevel(replay, "o1", { checks: 1, firstTry: 0 });
    expect([awardedXp(fresh, low, "o1"), awardedXp(low, high, "o1"), awardedXp(high, replay, "o1"), awardedXp(replay, worse, "o1")]).toEqual([25, 10, 0, 0]);
  });
  it("backs up invalid saves containing unknown IDs, impossible scores, or unmet prerequisites", () => {
    for (const levels of [
      { unknown: { stars: 3, xp: 35 } },
      { o1: { stars: 3, xp: 999 } },
      { o1: { stars: 1, xp: 35 } },
      { o2: { stars: 3, xp: 35 } },
      { sw1: { stars: 3, xp: 45 } }
    ]) {
      const storage = memory();
      const invalid = JSON.stringify({ ...newJourney(), levels });
      storage.setItem(JOURNEY_KEY, invalid);
      expect(loadJourney(storage)).toEqual(newJourney());
      expect(storage.data.get(JOURNEY_KEY + ":corrupt")).toBe(invalid);
    }
  });
  it("preserves valid v1 saves, including partial scores and old theme defaults", () => {
    const storage = memory();
    const journey = completeLevel(newJourney(), "o1", { checks: 1, firstTry: 0 });
    storage.setItem(JOURNEY_KEY, JSON.stringify({ ...journey, settings: { reducedMotion: true } }));
    expect(loadJourney(storage)).toEqual({ ...journey, settings: { reducedMotion: true, theme: "system" } });
  });
  it("rejects out-of-range, fractional, stale, future and finished answer events", () => {
    expect(isActiveAnswer(3, false, 2, 1, 4)).toBe(true);
    for (const [shown, finished, index, option, count] of [[3, false, 2, 9, 4], [3, false, 2, -1, 4], [3, false, 2, 1.5, 4], [3, false, 1, 0, 4], [3, false, 3, 0, 4], [3, true, 2, 0, 4]] as const) {
      expect(isActiveAnswer(shown, finished, index, option, count)).toBe(false);
    }
    expect(keyboardAnswerIndex("1", 4)).toBe(0);
    expect(keyboardAnswerIndex("4", 4)).toBe(3);
    for (const key of ["9", "0", "5", " ", "Enter", "1.5"]) expect(keyboardAnswerIndex(key, 4)).toBeNull();
  });
});
