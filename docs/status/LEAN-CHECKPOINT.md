# Status checkpoint

_Last updated: 2026-12-13_

## Where things stand

| | |
| --- | --- |
| **Branch** | `main` (also pushed as `fde-campus-game`) |
| **Game commit** | `c26fe49` Fill the five pillar buildings with 25 levels |
| **Playable** | Welcome chat with Dex, 3D campus, all six buildings: FDE Academy (12 Orientation levels) plus five pillar buildings with 5 levels each (37 levels), stars, XP, ranks, saves, light/dark/system themes, reduced motion |
| **Unlocking** | FDE Academy first; clearing it opens all five pillar buildings at once |

## History

| Date | Milestone |
| --- | --- |
| 2026-12-12 | Gamification research done ([docs/research](../research/README.md)). "Forward Base" mission concept prototyped, then rejected by the owner. |
| 2026-12-12 | Pivot to FDE Campus: bot onboarding, then a 3D map of buildings whose levels are lessons taught in chat. Island map replaced by a modern tech campus in a bright, casual-game palette (original art). |
| 2026-12-12 | Light, dark and system themes added; dark theme shows the campus at night. |
| 2026-12-13 | Dex redesigned as a chunky soft-white robot with lavender glasses and earmuffs and a graduation cap (original art, style from an owner reference). |
| 2026-12-13 | All earlier game code removed (King Street, Skills Island, expeditions, Aurora, React prototype, Rapier). Campus game committed and pushed to `main`. |
| 2026-12-13 | Docs rewritten: README with screenshots, architecture guide, research index. |
| 2026-12-13 | Pillar buildings completed: 25 levels written from the published field guides (`src/content/pillar-lessons.json`, each with its guide sections as `source`), pad trails on the campus, code examples in chat, and a fix for wide tables overflowing the level on phones. |
| 2026-12-13 | Living campus: cars loop the ring road in two lanes with head and tail lights, seven people walk the paths, and a player character stands on the next level's pad (walks to the next pad, faces the camera, opens the level when clicked). All of it freezes under reduced motion. On-screen view controls (pan arrows, home, zoom in/out; hold to repeat) plus arrow keys, +/− and 0 on the map. |
| 2026-12-13 | CI on `4c05c51` failed: the mobile smoke step timed out clicking "Let's begin" (desktop steps passed). Likely cause: two live 3D pages on a runner without a GPU. Fix (uncommitted): the engine stops its frame loop while a level is open or the tab is hidden, and the smoke test parks the idle page on `about:blank`. Smoke test passes locally with software WebGL forced (`--use-angle=swiftshader`); not yet confirmed on CI. |

## Test evidence (pillar buildings, committed as `c26fe49`)

| Check | Result |
| --- | --- |
| `npm run typecheck` | Pass |
| `npm test` | 2 files, 23 tests pass |
| `npm run build` | Pass |
| `npm run content:check` against the published learning repo | Pass: 13 lessons, 5 pillars, source `8acf41d` (content pack unchanged) |
| `scripts/playtest-smoke.mjs` (desktop, mobile, replay, resume, cleared Academy, pillar unlock, pillar levels on desktop and mobile) | Pass locally |
| Visual check | Pad trails for all five buildings in light and dark themes; code example and wide table on desktop and a 390 px phone |

## Open items

- **Pillar levels and the guides.** Pillar levels were written from the published guides (learning repo `8acf41d`). The owner's local learning repo has uncommitted guide edits; when those land, review the affected levels using each level's `source`.
- **Repo rename.** GitHub reports the repo has moved to `AnkitParekh007/forward-deployed-engerring-arena`. Pushes to the old URL still redirect; update the remote and badge links when convenient.

## Next step

Owner playtests the living campus (cars, walkers, player character) and the five pillar buildings; then consider a final "capstone" building that mixes all five pillars.


## L1 — Public launch hardening (proposed, pending release validation)

- Arena-specific rank thresholds: 0 / 300 / 650 / 1,000 / 1,400 XP; no upstream changes.
- Exact per-level score bounds and prerequisite validation on completion and version 1 save load/write; invalid saves follow the existing corrupt backup path.
- Incremental XP feedback on replay; active-question and answer-index guards; Escape from focused controls and focus restoration to the map.
- Added full-curriculum progression, score, save and input regressions plus focused Chromium smoke assertions. Existing historical evidence above remains unchanged. New test results must be taken from the L1 commit's actual validation, not the historical checkpoint.


## L2 — Release regression suite

- Baseline: verified L1 merge `827c37f`; existing merged-main CI run `49185374668` passed 29 tests, typecheck, build and Chromium smoke checks.
- Opt-in release harness and independent curriculum oracle added; see [release regression](../RELEASE-REGRESSION.md) for commands, coverage and limitations.
- The full L2 browser matrix is not certified until the new harness is actually executed and its report reviewed. No workflow changes or L3 implementation.


## L2.1 — Release evidence integrity

- Baseline `a66a8c0`. Strict unique result/status and exact matrix gating; isolated fresh committed build with SHA-256 asset manifest and before/after verification; setup failure reports explicit blocked evidence.
- Full browser matrix still requires actual execution; no application or workflow changes. See [release regression](../RELEASE-REGRESSION.md).

### L3 backlog (not started)

- L2-D03: white primary button text on green gradient has insufficient contrast by source/color calculation; validate with axe and adjust foreground/background in L3.
- L2-D04: explicit Tab/Shift+Tab traversal and modal focus containment coverage missing; add browser regression and correct any reproduced focus defect in L3.

L2.1 verification: merged L2 CI run `49187191668` passed all existing checks; 8 model callbacks / 277 isolated assertions and 5 native provenance tests passed, including the offline clean-snapshot build fixture. Full production browser matrix remains NOT_CERTIFIED.


## L2.3 — Regression defect remediation

- Baseline `338f9b3`, owner report `3e920cb7-f16e-4c1b-b424-13c094262477`: 12/16 passed, verified build provenance, all three accessibility scans failed contrast and Chromium storage failed a renderer request cancellation.
- L2-D03: targeted theme and control contrast remediation; deterministic token and computed-control checks alongside axe. Candidate browser validation pending.
- L2-D05: synchronize renderer and local request completion before/after each reload, retaining all request failure assertions. Timing hypothesis requires real Chromium rerun.
- L2-D04 modal Tab/Shift+Tab containment, broader accessibility, performance and persistence remain L3 backlog. No certification claimed.

L2.3 isolated evidence: 4/4 new native tests passed; exact helper/test/CSS blobs verified; UI test uses relevant verbatim rules only. 24 token pairs meet 4.5:1. Full recertification pending.


## L2.4 — CLOSED (exact certified baseline)

- Owner full matrix `96517d27-7f77-4b74-b520-a5977b4f1199` on `b3d3457539fa56ab9eeb780dc5aa572b0459e6f7`: 16/16 PASS, zero missing/failed/setup/gate issues, verified unchanged build fingerprint. [Archived evidence](../evidence/l2/96517d27-7f77-4b74-b520-a5977b4f1199.json).
- PR #14 merged; [merged-main CI](https://github.com/AnkitParekh007/fde-nexus-arena/actions/runs/49195404085) passed 29 tests, content check, build and Chromium smoke. Earlier pending/not-certified statements above describe historical runs only.
- L2-D01/D02/D03/D05 closed in tested scope; D04 and remaining axe incomplete findings remain L3.1. No full WCAG or performance certification implied.

## L3.0 — Evidence and baseline protocol

See [L3 baseline and acceptance gates](../L3-PERFORMANCE-BASELINE.md). Measured raw bundle bytes, functional/accessibility/persistence regression evidence and scenario elapsed times recorded; frame time, memory, load and storage latency baselines remain NOT MEASURED until owner benchmark runs. L3.1–L3.4 proposed gates defined; no optimization started. Preserve 16/16 regression on each new candidate.


## L3.1 — Accessibility and keyboard navigation (candidate)

- Baseline `5849306`; [implementation, evidence and acceptance](../L3-ACCESSIBILITY.md).
- L2-D04: explicit dialog tab containment, checkpoint anchoring, stable focus transitions, return to map row, scroll regions. New browser evidence required before closure.
- Previous incomplete glyph/star findings: candidate source corrections and computed checks, manual visual review still pending. Named conversation logs and question/answer/star semantics; effective OS/user reduced motion; CSS reflow proxy. Screen reader and true browser 200% zoom remain manual gates.
- Three isolated native focus tests passed (exact helper/test blob identities), 17 source contrast pairs >=4.5:1; no full candidate build or browser results asserted. Preserve 16/16 requirement and L3.2/L3.3/L3.4 backlog.


## L3.1 — Merged / owner acceptance recorded

- Verified PR #16 merge `562bb7ebb3f732e22ee4857b148e5f0f4c816ab1`. Owner attested M01–M05 PASS, observations not recorded; owner also reported 16/16 browser scenarios. [Archived record](../evidence/l3/l3-1-owner-manual-attestation-562bb7e.md).
- **OWNER_ATTESTED_PASS / ACCEPTANCE_EVIDENCE_PENDING**: matching full JSON, expanded accessibility evidence, residual axe dispositions and final CI status outstanding at initial review. L2-D04 and prior glyph/star findings remain tracked. No independent manual execution or WCAG certification claimed.
- L3.2 device baseline remains required before optimization. No code or gate changes.


## L3.1.1 — WebKit focus indicator remediation

- Owner report [4a57f79d-c0fd-454f-ac38-e84c55e61cc1](../evidence/l3/4a57f79d-c0fd-454f-ac38-e84c55e61cc1.json): 15/16 NOT_CERTIFIED, L3-D01 WebKit dark-intro focus failure. [Remediation](../L3-1-1-WEBKIT-FOCUS.md).
- Modal actual focus outline; stronger ring checks/diagnostics, completion heading/XP/hollow glyph contrast coverage. 3 isolated tests and 12 source contrast pairs pass; candidate browser evidence pending. Manual attestations preserved; L3.1 not closed.


## L3.1.2 — Automated certification / residual visual review

- Verified PR #18 merge `b9d9ca7836fac9ba4426ed1a3f39408fdf05806f` and CI 49208149372 success. [Full report](../evidence/l3/db45bdee-8512-4063-b70b-afa18c0b69c8.json): 16/16 PASS; 33 scans, 840 cycles, 3,360 presses, 0 escapes, 0 detected violations, 66/66 computed contrast checks. [Closure evidence](../L3-1-2-ACCESSIBILITY-EVIDENCE.md).
- L2-D04 and L3-D01 resolved in automated tested scope; 24 axe incomplete rule instances / 42 node instances documented with supporting computed ratios; visual disposition pending. M01–M05 5/5 owner-attested on 562bb7e preserved verbatim, M01/M05 delta on corrected revision PENDING. No full manual closure or WCAG certificate asserted.
- L3.2 benchmark preparation next; actual P01–P07 matched device measurements required before optimization. No application code, workflow, dependency or certification-gate changes.


## L3.2-A — Device benchmark infrastructure

- Verified PR #19 merged at 6d651bc; certified unoptimized application b9d9ca7 retained. [Benchmark tooling and local instructions](../L3-2-A-DEVICE-BENCHMARK.md) cover P01–P07 and eight workstreams; no renderer or release-gate changes.
- Six isolated calculation tests passed, exact model/test blobs verified; headed target device benchmark and actual metrics pending. No optimization, performance certification or public launch authorization. Original manual attestations and corrected-revision visual review remain unchanged.


## L3.2-B.1 — Benchmark reliability candidate

- [Diagnostic evidence and remediation](../L3-2-B-1-BENCHMARK-RELIABILITY.md): prior protocol 1 run 25262279-b87b-46c3-8ef6-319cbefef994, 7/8 completed on battery, native desktop exact primary-locator timeout. No app defect independently established; no renderer changes.
- Protocol 2 exact lesson row, navigation checks, action journal, partial frame evidence, targeted diagnostic, all-cohort short preflight, AC/Low Power Mode enforcement and phase progress. 6 new isolated contract tests passed; owner diagnostic and complete AC-powered run pending. 16/16 certification and manual attestations preserved; visual recheck outstanding.


## L3.2-B.2.1 — Native visibility candidate

- [Evidence and implementation](../L3-2-B-2-1-NATIVE-VISIBILITY.md): protocol 2 owner diagnostic f82084f0-ad25-4df6-8e5e-1ee869840c9d archived exactly, navigation/lesson pause passed, hidden phase setup unresolved; no renderer defect proven.
- Protocol 3 native Chromium minimize/restore and verified same-window tab alternative, trusted actual visibility event trace, full hold and resume gates, cleanup and failure classification. Seven new isolated tests passed; Linux blank-page probes did not establish hidden state. Target diagnostic and full AC-powered baseline pending. No renderer, budget, certification or manual attestation changes.


## L3.2-B.2.3 — Independent visibility mechanism

- [Native investigation](../L3-2-B-2-3-INDEPENDENT-VISIBILITY.md): original protocol 3 diagnostic be9d57d5-df89-4861-8d89-c1d95a4395a2 archived exactly; both Playwright transitions failed setup. Independent standalone direct CDP Linux blank-page proof PASS for both genuine trusted transitions; 3 isolated tests pass. macOS/pinned-browser and actual renderer validation pending. Full benchmark integration blocked; no changes to budgets, workloads, application, release gates or original attestations.


## L3.2-B.2.5 — Native application integration candidate

- [Owner native proof and integration](../L3-2-B-2-5-NATIVE-APPLICATION.md): MacBook standalone 2/2 PASS archived exactly; protocol 4 independent native Chromium application adapter and separate process evidence/budget gate implemented. 3 isolated tests and 2 real blank-page probes pass. Real local UI fixture navigation blocked by environment policy; actual MacBook application diagnostic pending. All existing workloads, historical certification and manual evidence preserved.


## L3.2-B.2.6 — Owner diagnostic evidence verified; L3.2-B.3 ready

- [Full baseline readiness and execution gates](../L3-2-B-3-BASELINE-READINESS.md). Protocol 4 owner diagnostic ce8ef7c6-8498-40ad-b759-3e8f274db4ed archived exactly; genuine independent application renderer suspension/resume, save and final provenance verified. Battery short diagnostic only; 0 full cohorts measured. Full eight-cohort AC-powered baseline requires physical MacBook execution and subsequent report review. No code or acceptance gate changes.
