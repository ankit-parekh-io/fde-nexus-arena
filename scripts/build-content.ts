// Builds src/content/content-pack.json from the learning repo.
//   node scripts/build-content.ts          write the pack
//   node scripts/build-content.ts --check  fail if the committed pack is out of date
// Learning repo location: FDE_LEARNING_DIR, or a sibling folder named forward-deployed-engerring-learning.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { buildPack } from "../src/content/adapters/index.ts";
import { ContentPack } from "../src/content/schema.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const learningDir = resolve(process.env.FDE_LEARNING_DIR ?? resolve(root, "..", "forward-deployed-engerring-learning"));
const outFile = resolve(root, "src/content/content-pack.json");
const check = process.argv.includes("--check");

if (!existsSync(resolve(learningDir, "src/data/foundations.js"))) {
  console.error(`Learning repo not found at ${learningDir}. Set FDE_LEARNING_DIR.`);
  process.exit(1);
}

const load = (path: string) => import(pathToFileURL(resolve(learningDir, path)).href);
const [foundations, simulations, diagnostic, diagrams, core] = await Promise.all([
  load("src/data/foundations.js"),
  load("src/data/simulations.js"),
  load("src/data/diagnostic.js"),
  load("src/lib/diagrams.js"),
  load("src/lib/core.js")
]);

const commit = execFileSync("git", ["rev-parse", "HEAD"], { cwd: learningDir, encoding: "utf8" }).trim();
const draft = buildPack({
  lifecycle: diagrams.DEPLOYMENT_LIFECYCLE_STAGES,
  pillars: diagnostic.diagnosticPillars,
  ranks: core.RANKS,
  xp: core.XP,
  meterStart: core.SIM_START,
  lessons: foundations.orientationLessons,
  simulations: simulations.simulations
}, { repo: "AnkitParekh007/forward-deployed-engerring-learning", commit });

const parsed = ContentPack.safeParse(draft);
if (!parsed.success) {
  console.error("Content pack failed validation:");
  for (const issue of parsed.error.issues) console.error(`  ${issue.path.join(".") || "(root)"}: ${issue.message}`);
  process.exit(1);
}

// Compare and write the draft rather than the parsed copy, so lesson blocks keep every field.
const json = `${JSON.stringify(draft, null, 2)}\n`;
const summary = `${draft.lessons.length} lessons, ${draft.simulations.length} simulations, ${draft.pillars.length} pillars, source ${commit.slice(0, 7)}`;

if (check) {
  const current = existsSync(outFile) ? readFileSync(outFile, "utf8") : "";
  // The source commit moves on every learning-repo commit; only content changes count as drift.
  const strip = (text: string) => text.replace(/"commit": "[0-9a-f]+"/, "");
  if (strip(current) !== strip(json)) {
    console.error(`Content pack is out of date with the learning repo (${summary}). Run npm run content.`);
    process.exit(1);
  }
  console.log(`Content pack is up to date: ${summary}`);
} else {
  writeFileSync(outFile, json);
  console.log(`Wrote ${outFile}: ${summary}`);
}
