import raw from "./content-pack.json";
import pillarRaw from "./pillar-lessons.json";
import { ContentPack, PillarLessons, type PillarLesson } from "./schema.ts";

// Validated once at startup; bad content fails loudly instead of breaking a level halfway.
export const content: ContentPack = ContentPack.parse(raw);

/** Pillar building levels, keyed by zone id. */
export const pillarLessons: Record<string, PillarLesson[]> = PillarLessons.parse(pillarRaw);
