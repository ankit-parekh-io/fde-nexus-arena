// Turns a lesson from the content pack into the bot's script for one level.
// The bot says the lesson's own words in order; each knowledge check becomes a question the
// player must answer to move on. Nothing here is invented: the lesson is the source of truth.
import type { KnowledgeCheck, Lesson } from "../content/schema.ts";
import type { z } from "zod";

type Check = z.infer<typeof KnowledgeCheck>;
type Block = Lesson["blocks"][number] & Record<string, unknown>;

export type BotStep =
  | { kind: "say"; text: string }
  | { kind: "card"; tone: string; title: string; text: string }
  | { kind: "list"; title: string; items: string[] }
  | { kind: "steps"; title: string; items: { label: string; text: string }[] }
  | { kind: "timeline"; items: { label: string; title: string; text: string }[] }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "diagram"; name: DiagramName }
  | { kind: "code"; lang: string; text: string }
  | { kind: "check"; check: Check };

/** Diagrams the game can draw from content-pack data. Others are skipped, not faked. */
export const DIAGRAMS = ["lifecycle", "pillars"] as const;
export type DiagramName = typeof DIAGRAMS[number];

const text = (value: unknown) => (typeof value === "string" ? value : "");
const strings = (value: unknown) => (Array.isArray(value) ? value.filter(item => typeof item === "string") : []);
const records = (value: unknown) =>
  (Array.isArray(value) ? value.filter((item): item is Record<string, unknown> => !!item && typeof item === "object") : []);

function toStep(block: Block): BotStep | null {
  switch (block.type) {
    case "p": return { kind: "say", text: text(block.text) };
    case "callout": return { kind: "card", tone: text(block.tone) || "accent", title: text(block.title), text: text(block.text) };
    case "list": return { kind: "list", title: text(block.title), items: strings(block.items) };
    case "steps":
      return { kind: "steps", title: text(block.title), items: records(block.items).map(item => ({ label: text(item.label), text: text(item.text) })) };
    case "timeline":
      return { kind: "timeline", items: records(block.items).map(item => ({ label: text(item.label), title: text(item.title), text: text(item.text) })) };
    case "table":
      return { kind: "table", head: strings(block.head), rows: (Array.isArray(block.rows) ? block.rows : []).map(strings) };
    case "diagram":
      return (DIAGRAMS as readonly string[]).includes(text(block.name)) ? { kind: "diagram", name: text(block.name) as DiagramName } : null;
    case "code": return { kind: "code", lang: text(block.lang), text: text(block.text) };
    case "check": {
      const { type: _type, ...check } = block as Check & { type: "check" };
      return { kind: "check", check };
    }
    default: return null;
  }
}

const isEmpty = (step: BotStep) =>
  ((step.kind === "say" || step.kind === "code") && !step.text) || (step.kind === "card" && !step.text) ||
  ((step.kind === "list" || step.kind === "steps" || step.kind === "timeline") && step.items.length === 0) ||
  (step.kind === "table" && step.rows.length === 0);

export function levelScript(lesson: Lesson): BotStep[] {
  const intro: BotStep = { kind: "say", text: lesson.summary };
  const steps = lesson.blocks.map(block => toStep(block as Block)).filter((step): step is BotStep => !!step && !isEmpty(step));
  return [intro, ...steps];
}

export const checkCount = (script: readonly BotStep[]) => script.filter(step => step.kind === "check").length;
