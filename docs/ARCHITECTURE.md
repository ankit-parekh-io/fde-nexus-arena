# Architecture

FDE Arena is a static single-page site. There is no server and no account: content ships inside the bundle and progress is saved in the browser.

## At a glance

```mermaid
flowchart LR
  L[Learning repo<br/>lessons and pillars] -- npm run content --> P[content-pack.json]
  P --> Z[zones.ts<br/>buildings and levels]
  P --> S[script.ts<br/>lesson to chat steps]
  J[pillar-lessons.json<br/>pillar levels] --> Z
  J --> S
  Z --> UI[ui.ts<br/>&lt;fde-journey&gt;]
  S --> UI
  PR[progress.ts<br/>saves, stars, XP] <--> UI
  UI <-- picks and labels --> C[campus-scene.ts<br/>3D campus]
  PR <--> LS[(localStorage)]
```

## Boot flow

1. `src/main.ts` loads the save with `loadJourney` and hands it to the `<fde-journey>` element. The whole game is playable from this point, using HTML panels only.
2. It then lazy-loads the engine, renderer and campus scene. If the device has neither WebGPU nor WebGL 2, the body gets `data-rendering="fallback"` and the game carries on in 2D.
3. Once the campus is up, the element and the scene talk through a small `MapView` interface: the element calls `setJourney`, `focusZone`, `setTheme` and `setReducedMotion`; the scene reports clicks through `onPick` and label positions through `onLabels`.

## Modules

| File | Role |
| --- | --- |
| `src/main.ts` | Boot, save wiring, lazy 3D start and the 2D fallback |
| `src/journey/ui.ts` | The `<fde-journey>` Lit element. Three screens: welcome chat, map HUD, level player. Also owns theme and settings |
| `src/journey/campus-scene.ts` | Builds the campus in Three.js: buildings, roads, level pads on a walkway, lights, sky, a custom orbit camera and raycast picking |
| `src/journey/progress.ts` | Zod schemas for the save, unlock rules, scoring, ranks |
| `src/journey/script.ts` | Turns a lesson's blocks into `BotStep`s that Dex plays in order |
| `src/journey/zones.ts` | The six campus buildings, where they stand, and which lessons are their levels |
| `src/journey/tutor.svg` | Dex, inlined into the shadow DOM |
| `src/engine/` | WebGPU renderer with WebGL 2 fallback, camera, resize and the frame loop |
| `src/content/` | The content pack built from the learning repo, the pillar levels (`pillar-lessons.json`), their Zod schemas, and the adapters that read the learning repo |

## How a level plays

`levelScript(lesson)` walks the lesson's blocks and turns each into one or more chat steps:

| Lesson block | Dex shows |
| --- | --- |
| Summary | A "Today's lesson" intro |
| Paragraph | A chat message |
| Callout | A tagged card: Key idea, Watch out, Try this or Common trap |
| List, steps, timeline, table | The matching card |
| Lifecycle or pillars diagram | A drawn diagram (other diagrams are skipped) |
| Code | A dark code panel that scrolls sideways on small screens |
| Knowledge check | A "Quick check" with numbered answers and an explanation |

A wrong answer gets a gentle nudge and another try. The level ends with a score from `scoreLevel`.

## Progress and saves

Saves live in `localStorage` under `fde-arena:journey`:

```ts
{
  version: 1,
  profile: { name, background, target } | null,   // from the welcome chat
  levels: { [lessonId]: { stars: 1 | 2 | 3, xp } },  // best result per level
  settings: { reducedMotion: boolean, theme: "system" | "light" | "dark" }
}
```

- **Unlocking.** FDE Academy is open from the start. A building with `requires` set opens once that building is cleared: all five pillar buildings require FDE Academy, so they open together. A building with no levels shows "Coming soon". Inside a building, a level opens when the level before it is cleared.
- **Scoring.** 3 stars if every check is right on the first try, 2 if at least half are, otherwise 1. XP is the pack's lesson XP plus check XP for each first-try answer.
- **Arena ranks.** Recruit 0, Field Associate 300, Deployed Engineer 650, Field Lead 1,000 and Field CTO 1,400 XP. The maximum available is 1,585 XP (37 levels, 66 checks); upstream ranks are not changed.
- **Replays** keep the best stars and XP, so XP cannot be farmed. Completion feedback shows only the incremental XP awarded.
- **Integrity.** Completion requires a known unlocked level, its real checkpoint count, and an integer first-try count within bounds. Version 1 saves retain their format; unknown IDs, impossible star/XP pairs or unmet prerequisites trigger the existing corrupt-save backup and fresh start.
- **Unreadable saves** are copied to `fde-arena:journey:corrupt` before a fresh start, so nothing is lost silently.
- **Start over** clears progress but keeps the theme and motion settings.

## Theming

Light colours are CSS variables on `:root` and dark colours on `:root[data-theme="dark"]`. They inherit into the element's shadow DOM. `applyTheme` sets `data-theme`, updates the `theme-color` meta tag, and tells the campus to switch between day and night lighting. "System" follows `prefers-color-scheme` and reacts when it changes.

## Where the levels come from

| Building | Source | File |
| --- | --- | --- |
| FDE Academy | The learning site's Orientation lessons, imported by `npm run content` | `src/content/content-pack.json` (generated) |
| Five pillar buildings | Written for the game from the learning repo's field guides | `src/content/pillar-lessons.json` (edited by hand) |

Each pillar level has a `source` naming the guide file and sections it draws on, so it can be checked against the guide when the guide changes.

## Adding or changing pillar levels

1. Edit the building's list in `src/content/pillar-lessons.json`. Each level is a lesson with a unique id, a title, minutes, a summary, `blocks` and a `source`.
2. Blocks can be `p`, `callout` (tone `accent`, `amber`, `blue` or `red`), `list`, `steps`, `timeline`, `table`, `code` or `check`. Give every level at least one `check`.
3. The order in the file is the play order, and the campus places one pad per level along the building's `trail` in `src/journey/zones.ts`.
4. Run `npm test` and the smoke test. The tests check every level loads, has checks, and has a source.

## Adding a new building

1. Add a zone to `src/journey/zones.ts` with a landmark, a position, a `trail` for its pads and, if it should wait for another building, `requires`.
2. Add a builder for its landmark in `src/journey/campus-scene.ts`.
3. Add its levels as above.

## Testing

| Check | Command | Covers |
| --- | --- | --- |
| Unit tests | `npm test` | Content pack and pillar level schemas, unlocking, scoring, saves, lesson scripts |
| Types | `npm run typecheck` | The whole project |
| Content | `npm run content:check` | The committed pack matches the learning repo |
| Browser | `node scripts/playtest-smoke.mjs` | Onboarding, levels, replay, resume, unlocking the pillar buildings, pillar levels on desktop and mobile, against the production build |

CI runs all four on every push and pull request.
