<div align="center">

# 🎓 FDE Nexus Arena

**Stop reading about Forward Deployed Engineering. Start playing it.**

Learn the skills of a Forward Deployed Engineer on a 3D tech campus with Dex, your robot tutor.

**37 levels · 66 knowledge checks · 6 campus zones · 5 ranks**

[Play FDE Nexus Arena](https://fde-nexus-arena.ankit-parekh.dev/) · [Explore the curriculum](#-the-campus) · [Run locally](#-quick-start) · [Project status](docs/status/LEAN-CHECKPOINT.md)

[![CI](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/workflows/ci.yml/badge.svg)](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Lit](https://img.shields.io/badge/Lit-3-324fff?logo=lit&logoColor=white)

<img src="docs/images/campus-light.jpg" alt="The FDE campus: a 3D island with office buildings, a walkway of level pads and the FDE Academy panel listing levels with stars" width="860">

</div>

FDE Nexus Arena turns the [FDE Nexus learning guide](https://fde-nexus.ankit-parekh.dev/) into a browser game. Every building on the campus is a section of the guide. Every level is a lesson that **Dex**, your tutor, teaches step by step in chat, with quick checks along the way. Clear a level to unlock the next, earn stars and XP, and climb from Recruit to Field CTO.

**Who is it for?** Software engineers exploring forward deployment, applied AI engineers, solutions engineers and learners who want to practice the technical and customer-facing skills of the role. It is a learning tool, not an employer-endorsed interview simulator or a professional certification.

**Release status:** Development preview. Original Arena code is MIT-licensed; a hosted public demo and public distribution remain pending release and asset-rights review. The local development instructions below are available to repository collaborators.

## ✨ Highlights

- **A tutor, not a textbook.** Dex explains each idea in short messages, key-idea cards, timelines, tables, diagrams and code examples, then asks a quick check before moving on.
- **A campus you can explore.** Spin, zoom and click around a stylised 3D tech campus. Buildings light up as their sections open.
- **Real progress.** 37 levels across six buildings. Levels unlock in order inside each building. Answer every check right first time for 3 stars. Replays keep your best score and never farm XP.
- **Made for everyone.** Light, dark and system themes, a reduced-motion setting, full keyboard play, and a 2D fallback when the device has no WebGPU or WebGL 2.
- **Local-first.** No account or application backend. See the [privacy notice](PRIVACY.md) for storage limitations and hosting information.

## 🖼️ A look inside

| Meet Dex | Learn in chat | Campus at night |
| :---: | :---: | :---: |
| <img src="docs/images/welcome.jpg" alt="Welcome screen: Dex greets the player and offers light, dark and system themes" width="280"> | <img src="docs/images/lesson.jpg" alt="A lesson in progress: Dex shows the five pillars as cards and a key-idea callout" width="280"> | <img src="docs/images/campus-dark.jpg" alt="The campus in dark theme, with lit windows and lamps" width="280"> |

## 🗺️ The campus

Start at the FDE Academy. Clear all 12 of its levels and the five pillar buildings open together, so you choose which pillar to learn next.

| Building | Section of the guide | Levels |
| --- | --- | --- |
| 🏫 **FDE Academy** | Orientation | 12 |
| 🏙️ **Engineering Tower** | Software & Systems Velocity | 5 |
| 🗄️ **Data Center** | Distributed Data & AI Stack | 5 |
| 🛡️ **Security Ops Center** | Enterprise Security & Infra | 5 |
| 🧩 **Strategy Studio** | Problem Decomposition | 5 |
| 🤝 **Client HQ** | Client Diplomacy & Stakeholder EQ | 5 |

That's **37 levels** in all. The pillar levels are drawn from the learning guide's field guides, and each has two quick checks.

<details>
<summary><b>🏫 FDE Academy levels</b></summary>

1. What a Forward Deployed Engineer actually does
2. FDE vs SWE vs Solutions Engineer vs Consultant
3. A week in the field
4. The five pillars you'll be measured on
5. The FDE toolkit: what to learn first
6. Starting from zero: what to learn before the tracks
7. Communication frameworks you'll use every day
8. Your first 90 days on a deployment
9. Field triage: debugging inside someone else's network
10. Proving impact and feeding the product
11. How enterprises buy software (and why it matters to you)
12. Working sustainably in the field

</details>
<details>
<summary><b>🏙️ Engineering Tower levels</b></summary>

1. Velocity is a fundamentals problem
2. Core CS that actually shows up
3. Git and APIs on customer sites
4. Read a codebase in an hour, test what matters
5. Debug by method, prototype fast, hand over well

</details>
<details>
<summary><b>🗄️ Data Center levels</b></summary>

1. Enterprise data and how to ingest it
2. Dirty data and entity resolution
3. Pick the right engine, fix skewed Spark jobs
4. AI from prototype to production
5. AI tools, evals and security

</details>
<details>
<summary><b>🛡️ Security Ops Center levels</b></summary>

1. The network boundary and TLS inspection
2. Shipping into an air gap
3. Identity and compliance
4. Deployment models and Kubernetes basics
5. Observe, upgrade and respond to incidents

</details>
<details>
<summary><b>🧩 Strategy Studio levels</b></summary>

1. Why decomposition is the core skill
2. Operator, constraint and ontology
3. Data, writeback and twists
4. The 45-minute drill
5. Red flags in decomp rounds

</details>
<details>
<summary><b>🤝 Client HQ levels</b></summary>

1. The hybrid mindset and real discovery
2. Frameworks for hard conversations
3. Bad news early, evidence weekly
4. How enterprises buy, and pilots that land
5. Value math and stakeholder maps

</details>

### Stars, XP and ranks

| Result | Reward |
| --- | --- |
| Every check right on the first try | ⭐⭐⭐ |
| At least half right on the first try | ⭐⭐ |
| Level finished | ⭐ |
| XP per level | 25, plus 10 for each check right on the first try |

The Arena has its own rank thresholds; all 37 levels and 66 checks yield up to 1,585 XP. Replays display only newly earned XP.

**Ranks:** Recruit (0 XP) → Field Associate (300) → Deployed Engineer (650) → Field Lead (1,000) → Field CTO (1,400)

## 🎮 Controls

| Input | Action |
| --- | --- |
| Drag · scroll · pinch | Orbit and zoom the campus |
| Click a building or level pad | Open it |
| <kbd>Enter</kbd> | Continue the lesson |
| <kbd>1</kbd> – <kbd>4</kbd> | Answer a quick check |
| <kbd>Esc</kbd> | Close a level |

## 🚀 Quick start

You need Node.js 22.18 or newer.

```sh
npm ci
npm run dev
```

Then open http://localhost:5173/.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build the static site into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the unit tests |
| `npm run typecheck` | Type-check without building |
| `npm run content` | Rebuild the content pack from the learning repo |
| `npm run content:check` | Fail if the content pack is out of date |
| `node scripts/playtest-smoke.mjs` | Play the game end to end in headless Chromium (needs Playwright) |

For the opt-in public-release regression suite (three browser engines, full curriculum journey, storage faults, accessibility and subdirectory hosting), see [Release regression](docs/RELEASE-REGRESSION.md). Selected release-review branches run the full suite in CI; ordinary CI runs the smoke suite.

The content scripts look for the learning repo in a sibling folder named `fde-nexus`, or wherever `FDE_LEARNING_DIR` points. The `?debug` parameter exposes local regression instrumentation, not a security boundary.

## 🧱 Tech stack

| Layer | Choice |
| --- | --- |
| Build | Vite 8, TypeScript |
| 3D | Three.js r187, WebGPU renderer with a WebGL 2 fallback |
| Interface | Lit 3 web component |
| Data | Zod 4 schemas for the content pack and saves |
| Tests | Vitest unit tests and a Playwright smoke test |

How the pieces fit together is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 📁 Project layout

```text
src/
├── main.ts                 Boots the game; loads the 3D campus when the device supports it
├── styles.css              Page styles and the light/dark theme colours
├── journey/
│   ├── ui.ts               <fde-journey>: welcome chat, map HUD and level player
│   ├── campus-scene.ts     The 3D campus: buildings, level pads, camera and picking
│   ├── progress.ts         Profile, saves, unlocking, stars, XP and ranks
│   ├── script.ts           Turns a lesson into Dex's chat steps
│   ├── zones.ts            Campus buildings and their levels
│   └── tutor.svg           Dex
├── engine/                 Renderer setup and the frame loop
└── content/                Content pack from the learning repo, pillar levels, and their schemas
scripts/                    Content pack builder and browser smoke test
tests/                      Unit tests
docs/                       Architecture, research and status notes
```

## 📚 Documentation

| Doc | What's inside |
| --- | --- |
| [Architecture](docs/ARCHITECTURE.md) | Boot flow, modules, save format, and how to add a building's levels |
| [Research](docs/research/README.md) | Background research on game-based learning that informed the design |
| [Status](docs/status/LEAN-CHECKPOINT.md) | Current state, test evidence and next steps |
| [L3 baseline and acceptance](docs/L3-PERFORMANCE-BASELINE.md) | Archived L2 certification, measured baselines, reproducible benchmark protocol and L3 gates |

## 🤝 Contributing

1. Run `npm test` and `npm run build` before you push. CI also checks the content pack and plays the game in Chromium.
2. Orientation lessons come from the learning repo through the content pack; change them there. Pillar levels live in `src/content/pillar-lessons.json` and name the guide sections they draw on, so update them when those sections change.
3. Art is primarily implemented in code and SVG; publication rights remain subject to owner review. See [license and rights](LICENSE-POLICY.md).

## Publication and security

[License and rights](LICENSE-POLICY.md) · [Privacy](PRIVACY.md) · [Security reporting](SECURITY.md) · [Contribution guidance](CONTRIBUTING.md) · [L5 audit](docs/L5-PUBLICATION-AUDIT.md)

The build emits `dist/third-party-notices.txt`, `dist/license.txt`, `dist/license-policy.txt` and `dist/privacy.txt`. Original Arena code is available under the [MIT license](LICENSE). Third-party materials retain their own licenses; public distribution and hosted demo remain pending approval. This is an independent educational project, not an employer endorsement.
