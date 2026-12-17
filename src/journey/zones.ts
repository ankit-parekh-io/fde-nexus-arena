// The campus zones. Each zone is one building and one section of the learning site; its levels are lessons
// from the content pack, played in the site's own order.
import { content, pillarLessons } from "../content/index.ts";
import type { Lesson } from "../content/schema.ts";

export type LandmarkKind = "academy" | "tower" | "datacenter" | "soc" | "studio" | "clienthq";

export type Zone = {
  id: string;
  name: string;
  topic: string;
  blurb: string;
  landmark: LandmarkKind;
  /** Where the building stands on the campus, in world units (x, z). */
  at: readonly [number, number];
  /** Lesson ids, in play order. Empty means the zone's content is not in the game yet. */
  levels: readonly string[];
  /** A zone that must be cleared before this one opens. */
  requires?: string;
  /** Where the zone's level pads run on the campus, as a path of (x, z) points. Orientation has its own walkway. */
  trail?: readonly (readonly [number, number])[];
};

// "How to use this guide" (o5) is about the website, not the job, so it is not a level.
const orientationLevels = content.lessons.map(lesson => lesson.id).filter(id => id !== "o5");
const pillar = (id: string) => content.pillars.find(p => p.id === id)!;
// The five pillar buildings all open once Orientation is cleared, so players choose their own order.
const pillarLevels = (zoneId: string) => (pillarLessons[zoneId] ?? []).map(lesson => lesson.id);

export const zones: readonly Zone[] = [
  {
    id: "orientation", name: "FDE Academy", topic: "Orientation",
    blurb: "What a Forward Deployed Engineer is, how the job works week to week, and how to start from zero.",
    landmark: "academy", at: [-8, 2], levels: orientationLevels
  },
  {
    id: "software", name: "Engineering Tower", topic: pillar("software_engineering").name,
    blurb: pillar("software_engineering").description, landmark: "tower", at: [-9, -7], levels: pillarLevels("software"), requires: "orientation", trail: [[-9.4, -3.6], [-7, -3.4], [-4.6, -3.6]]
  },
  {
    id: "data", name: "Data Center", topic: pillar("data_ai_infra").name,
    blurb: pillar("data_ai_infra").description, landmark: "datacenter", at: [0, -8], levels: pillarLevels("data"), requires: "orientation", trail: [[1.2, -4.6], [1.3, -2.4], [1.2, -0.2]]
  },
  {
    id: "security", name: "Security Ops Center", topic: pillar("enterprise_security").name,
    blurb: pillar("enterprise_security").description, landmark: "soc", at: [9.5, -7], levels: pillarLevels("security"), requires: "orientation", trail: [[7.4, -4.4], [5.8, -3.2], [4.4, -1.4]]
  },
  {
    id: "decomp", name: "Strategy Studio", topic: pillar("decomp_problem_solving").name,
    blurb: pillar("decomp_problem_solving").description, landmark: "studio", at: [3.5, 1.5], levels: pillarLevels("decomp"), requires: "orientation", trail: [[1.6, 4.4], [3.6, 4.2], [5.8, 4.4]]
  },
  {
    id: "client", name: "Client HQ", topic: pillar("client_diplomacy").name,
    blurb: pillar("client_diplomacy").description, landmark: "clienthq", at: [11, 2], levels: pillarLevels("client"), requires: "orientation", trail: [[12.4, 4.6], [12.6, 6.6], [12.2, 8.6]]
  }
];

export const lessonById = new Map<string, Lesson>([...content.lessons, ...Object.values(pillarLessons).flat()].map(lesson => [lesson.id, lesson]));

export function zoneOf(lessonId: string) {
  return zones.find(zone => zone.levels.includes(lessonId));
}
