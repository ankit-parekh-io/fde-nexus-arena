// The journey save: who the player is and which levels they have cleared.
// Kept under its own key so the earlier prototype's save is never overwritten.
import { z } from "zod";
import { content } from "../content/index.ts";
import { lessonById, zoneOf, zones, type Zone } from "./zones.ts";
import { checkCount, levelScript } from "./script.ts";

export const JOURNEY_KEY = "fde-arena:journey";

export const backgrounds = [
  { id: "new", label: "New to tech", detail: "I haven't worked as an engineer yet" },
  { id: "entry", label: "0–2 years", detail: "Early-career engineer" },
  { id: "mid", label: "2–5 years", detail: "Mid-level software engineer" },
  { id: "senior", label: "5–9 years", detail: "Senior engineer or solutions architect" },
  { id: "staff", label: "10+ years", detail: "Staff, principal or field CTO" },
  { id: "transitioner", label: "Switching roles", detail: "Coming from SWE, solutions or DevOps" }
] as const;

export const targets = [
  { id: "palantir", label: "Palantir" },
  { id: "databricks", label: "Databricks" },
  { id: "scale_ai", label: "Scale AI" },
  { id: "openai_anthropic", label: "OpenAI & Anthropic" },
  { id: "snowflake", label: "Snowflake" },
  { id: "undecided", label: "Not decided yet" }
] as const;

type Ids<T extends readonly { id: string }[]> = [T[number]["id"], ...T[number]["id"][]];
const ids = <T extends readonly { id: string }[]>(list: T) => list.map(item => item.id) as Ids<T>;

export const Profile = z.object({
  name: z.string().trim().min(1).max(40),
  background: z.enum(ids(backgrounds)),
  target: z.enum(ids(targets))
});
export type Profile = z.infer<typeof Profile>;

export const LevelRecord = z.object({
  stars: z.number().int().min(1).max(3),
  xp: z.number().int().nonnegative()
});

type LevelRecord = z.infer<typeof LevelRecord>;

// Arena-specific rank thresholds, independent of the upstream learning site's XP economy.
export const ARENA_RANKS: readonly { name: string; min: number }[] = [
  { name: "Recruit", min: 0 },
  { name: "Field Associate", min: 300 },
  { name: "Deployed Engineer", min: 650 },
  { name: "Field Lead", min: 1000 },
  { name: "Field CTO", min: 1400 }
];

const levelChecks = new Map(zones.flatMap(zone => zone.levels.map(id =>
  [id, checkCount(levelScript(lessonById.get(id)!))] as const)));

export function checksForLevel(lessonId: string): number | undefined {
  return levelChecks.get(lessonId);
}

export function maximumArenaXp(): number {
  return [...levelChecks.values()].reduce((sum, checks) => sum + scoreLevel({ checks, firstTry: checks }).xp, 0);
}

function recordIsPossible(lessonId: string, record: LevelRecord): boolean {
  const checks = checksForLevel(lessonId);
  if (checks === undefined) return false;
  for (let firstTry = 0; firstTry <= checks; firstTry++) {
    const score = scoreLevel({ checks, firstTry });
    if (score.stars === record.stars && score.xp === record.xp) return true;
  }
  return false;
}

export const Journey = z.object({
  version: z.literal(1),
  profile: Profile.nullable(),
  levels: z.record(z.string(), LevelRecord),
  settings: z.object({
    reducedMotion: z.boolean(),
    // Older saves have no theme; they follow the device setting.
    theme: z.enum(["system", "light", "dark"]).default("system")
  })
}).superRefine((journey, ctx) => {
  const levels = journey.levels;
  for (const [id, record] of Object.entries(levels)) {
    if (!recordIsPossible(id, record)) {
      ctx.addIssue({ code: "custom", path: ["levels", id], message: "Unknown level or impossible completion result" });
    }
  }
  for (const zone of zones) {
    const required = zone.requires ? zones.find(item => item.id === zone.requires) : undefined;
    for (let index = 0; index < zone.levels.length; index++) {
      const id = zone.levels[index]!;
      if (!Object.hasOwn(levels, id)) continue;
      if ((index > 0 && !Object.hasOwn(levels, zone.levels[index - 1]!)) ||
          (required && !required.levels.every(requiredId => Object.hasOwn(levels, requiredId)))) {
        ctx.addIssue({ code: "custom", path: ["levels", id], message: "Completion has unmet prerequisites" });
      }
    }
  }
});
export type Journey = z.infer<typeof Journey>;

export const newJourney = (): Journey => ({ version: 1, profile: null, levels: {}, settings: { reducedMotion: false, theme: "system" } });
export type ThemeSetting = Journey["settings"]["theme"];

type Storage = Pick<globalThis.Storage, "getItem" | "setItem">;

// A missing save starts a new journey; an unreadable one is kept under a backup key first.
export function loadJourney(storage: Storage, onRecovered?: () => void): Journey {
  const text = storage.getItem(JOURNEY_KEY);
  if (!text) return newJourney();
  try {
    const parsed = Journey.safeParse(JSON.parse(text));
    if (parsed.success) return parsed.data;
  } catch { /* fall through */ }
  storage.setItem(`${JOURNEY_KEY}:corrupt`, text);
  onRecovered?.();
  return newJourney();
}

export function writeJourney(storage: Storage, journey: Journey) {
  storage.setItem(JOURNEY_KEY, JSON.stringify(Journey.parse(journey)));
}

export const totalXp = (journey: Journey) => Object.values(journey.levels).reduce((sum, level) => sum + level.xp, 0);

export function rankFor(xp: number) {
  const ranks = ARENA_RANKS;
  let index = 0;
  ranks.forEach((rank, i) => { if (xp >= rank.min) index = i; });
  const current = ranks[index]!;
  const next = ranks[index + 1];
  return { current, next };
}

export type ZoneState = "open" | "cleared" | "locked" | "soon";
export type LevelState = "cleared" | "open" | "locked";

const isCleared = (journey: Journey, zone: Zone) => zone.levels.length > 0 && zone.levels.every(id => journey.levels[id]);

// Zones open in order: each one needs every earlier zone with content to be cleared.
export function zoneState(journey: Journey, zone: Zone): ZoneState {
  if (zone.levels.length === 0) return "soon";
  const required = zone.requires ? zones.find(other => other.id === zone.requires) : undefined;
  if (required && !isCleared(journey, required)) return "locked";
  return isCleared(journey, zone) ? "cleared" : "open";
}

// Levels open one at a time: a level is playable once the one before it is cleared.
export function levelState(journey: Journey, zone: Zone, lessonId: string): LevelState {
  const index = zone.levels.indexOf(lessonId);
  if (index < 0 || zoneState(journey, zone) === "locked") return "locked";
  if (Object.hasOwn(journey.levels, lessonId)) return "cleared";
  return index === 0 || journey.levels[zone.levels[index - 1]!] ? "open" : "locked";
}

/** The first level the player has not cleared yet, if any. */
/** The level the map points at: the next one in the zone the player is looking at, else the overall next. */
export function spotlight(journey: Journey, zoneId?: string) {
  const zone = zones.find(item => item.id === zoneId);
  if (zone && zoneState(journey, zone) === "open") {
    const lessonId = zone.levels.find(id => !journey.levels[id]);
    if (lessonId) return { zone, lessonId };
  }
  return nextLevel(journey);
}

export function nextLevel(journey: Journey) {
  for (const zone of zones) {
    if (zoneState(journey, zone) !== "open") continue;
    const lessonId = zone.levels.find(id => !journey.levels[id]);
    if (lessonId) return { zone, lessonId };
  }
  return null;
}

export type LevelResult = { checks: number; firstTry: number };

export function scoreLevel({ checks, firstTry }: LevelResult) {
  if (!Number.isInteger(checks) || !Number.isInteger(firstTry) || checks < 0 || firstTry < 0 || firstTry > checks) {
    throw new RangeError("Invalid checkpoint result");
  }
  const stars = checks === 0 || firstTry === checks ? 3 : firstTry * 2 >= checks ? 2 : 1;
  const xp = content.xp.lesson! + firstTry * content.xp.check!;
  return { stars, xp };
}

// Replays keep the best stars and XP, so replaying never farms points.
export function completeLevel(journey: Journey, lessonId: string, result: LevelResult): Journey {
  const zone = zoneOf(lessonId);
  if (!zone || levelState(journey, zone, lessonId) === "locked") throw new RangeError("Level is not playable");
  if (checksForLevel(lessonId) !== result.checks) throw new RangeError("Checkpoint count does not match lesson");
  const score = scoreLevel(result);
  const previous = journey.levels[lessonId];
  const best = previous ? { stars: Math.max(previous.stars, score.stars), xp: Math.max(previous.xp, score.xp) } : score;
  return { ...journey, levels: { ...journey.levels, [lessonId]: best } };
}

/** Actual newly awarded XP, not the total score of a replayed level. */
export function awardedXp(before: Journey, after: Journey, lessonId: string): number {
  return (after.levels[lessonId]?.xp ?? 0) - (before.levels[lessonId]?.xp ?? 0);
}
