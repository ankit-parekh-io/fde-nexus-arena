# L2 — Release Regression Suite

Baseline: L1 merged-main commit `827c37fa2c9803a7d56bba3d3fca7ea2697baba5`; L2.1 evidence hardening baseline `a66a8c0db92341dab56f28ad68e18d8154a21455`.

This suite is opt-in and does not alter the existing CI workflow or gameplay. The test oracle derives the curriculum inventory from the committed JSON and independently enforces the L1 XP and rank contract. The browser marathon never seeds progress or calls game state transition methods: it clicks actual controls and reads localStorage only to assert outcomes. Storage corruption and fault scenarios intentionally inject invalid data or deny storage in separate fresh contexts.

## Reproduce locally

Use Node 22.18+ and a clean checkout. Install the locked application dependencies and pinned test-only tooling without modifying the lockfile:

```sh
npm ci
npm run test:release:model
npm test
npm install --no-save --package-lock=false playwright@1.58.2 axe-core@4.10.3
npx playwright install chromium firefox webkit
npm run test:release
```

On Linux, use `npx playwright install --with-deps chromium firefox webkit` if browser system libraries are missing. The harness builds a fresh temporary committed snapshot and serves its `dist` on an ephemeral loopback port under `/fde-nexus-arena/` (root requests deliberately 404). No account, backend, paid infrastructure, or GitHub Actions run is required.

Focused diagnostics:

```sh
npm run test:release -- --browser=chromium --case=journey
npm run test:release -- --browser=chromium --case=graphics
npm run test:release -- --case=accessibility
npm run test:release -- --browser=webkit
```

Set `RELEASE_TIMEOUT_MS` for slower environments. The harness requires Git, tar, Node 22.18+, a clean checkout (including untracked files), and npm access or a populated npm cache. Every run archives the committed tree into a temporary directory, executes locked `npm ci --include=dev` and `npm run build`, fingerprints every output path and byte sequence with SHA-256, verifies served bytes, and rechecks source revision and output fingerprint before certification. It does not use an existing checkout `dist`. Pinned Playwright and axe-core versions are checked. This is local build provenance, not cryptographic attestation against a hostile machine or compromised dependency registry.

## Required matrix (16 scenarios)

| Scenario | Chromium | Firefox | WebKit | Coverage |
|---|---|---|---|---|
| Journey | Required | Required | Required | 37 levels in legal order; 66 checkpoints; five ranks; 1585 XP; exact save records; wrong, invalid, duplicate inputs, three replay cases, Escape and focus restoration, reload |
| Storage | Required | Required | Required | Persistence, corruption backup, denied localStorage, quota failure |
| Mobile | Required | Required | Required | Touch context, portrait, landscape, narrow viewport, lesson geometry |
| Accessibility | Required | Required | Required | axe WCAG 2 A/AA and 2.1 A/AA scans of welcome, light/dark map, light/dark lesson and dark map after first clear |
| Native | Required | Required | Required | Actual native renderer startup or explicit app fallback; production subdirectory assets and gameplay |
| Graphics | Required | — | — | Chromium software WebGL/WebGPU where available; actual camera zoom, canvas building and level pointer picking |

Journey/storage/mobile/accessibility explicitly deny WebGPU and WebGL and verify the app's fallback path. Native browser tests report which renderer actually started; a fallback result does not establish GPU compatibility. Graphics requires a working 3D renderer and fails if unavailable. It uses read-only debug geometry to find visible click coordinates, then real pointer input, never directly invoking picking functions.

## Evidence and gating

The full matrix records pass/fail/blocked status, elapsed time, scenario evidence, commit, and the final verdict in `test-results/release-regression/report.json` (ignored by Git). Failed and blocked scenarios return nonzero. A filtered diagnostic can exit successfully, but missing scenarios always keep the full verdict NOT_CERTIFIED. Each invocation writes a unique run-ID JSON and atomically updates `report.json`, starting with a NOT_CERTIFIED running report before dependency/build setup. Setup errors produce blocked scenario records and nonzero exit. A full PASS requires exactly one valid passing record for each of the 16 required scenarios, no unexpected/duplicate results, and verified unchanged commit/build fingerprints. Filtered diagnostics cannot certify the full matrix. Use the unique report file for parallel runs; `report.json` represents the last writer. Failure to start Node or write the report directory itself cannot produce a new report.

Axe violations fail the accessibility scenario and are captured with node targets; incomplete findings require manual review. This is an automated check, not WCAG certification. Viewport emulation is not actual iOS/Android device testing. Browser compatibility beyond the tested engines/versions, screen readers, full visual and real-device performance remain separate manual checks.

## Evidence at implementation

- Existing L1 CI: [run 49185374668](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49185374668), 29/29 tests, build, Chromium smoke passed on the baseline only.
- L2 model: 3 test callbacks and 240 assertions passed in an isolated JavaScript environment using the exact model/test callback source, full committed curriculum and a substitute assertion adapter. This is not native Node test-runner output.
- L2 script bodies parsed successfully after removing module imports/exports and substituting import.meta.url.
- Native node:test, npm build and Playwright/axe matrix: NOT RUN in the implementation environment; GitHub DNS unavailable, Node 22.16 below project minimum, Playwright/axe/Vite absent. Existing CI does not execute this new suite.
- Full L2 release verdict: NOT_CERTIFIED pending actual browser results and review. Do not treat historical L1 results, model assertions or authored scenarios as browser evidence.

## L2.1 verification evidence

- Merged L2 baseline `a66a8c0`: [CI run 49187191668](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49187191668) completed successfully. Logs confirm 29/29 existing unit tests, typecheck/build, curriculum consistency and Chromium smoke passed; npm reported zero vulnerabilities at that run. These are baseline results, not L2.1 browser results.
- L2.1 model: 8 test callbacks and 277 assertions passed using candidate source, full committed curriculum JSON and an isolated JavaScript assertion adapter. This is not native Node test-runner output.
- L2.1 provenance: 5/5 native `node --test` tests passed on Node 22.16, with both provenance files independently verified against their Git blob hashes. Includes actual offline npm ci/build in a temporary committed dependency-free fixture, stale checkout dist exclusion, ignored .env exclusion, content mutation, symlink rejection, clean Git state and commit/tree/fingerprint changes.
- Five JavaScript module bodies parsed successfully after module-wrapper adaptation. Full project fresh build and 16-scenario Playwright/axe execution remain unverified (local Node below required 22.18 and project dependencies unavailable). No browser certification claimed.
- L3 backlog: primary button contrast and complete Tab/Shift+Tab modal focus containment verification. No application fixes in L2.1.

## L2.3 remediation and reproduction

Baseline user-run report `3e920cb7-f16e-4c1b-b424-13c094262477`, commit `338f9b3`: 12/16 passed; all three accessibility scenarios failed color contrast, Chromium storage failed on a renderer request ERR_ABORTED. Reported build fingerprint `7973431268afdf4cd1ac4ba857db2f72bccad1f9ce26ea02f91529f64ef5531a` was unchanged. L2.3 uses accessible theme colors and opaque control surfaces; checks computed control contrast alongside unchanged axe rules and adds light lesson and post-clear dark map scans. Every controlled reload waits for fresh renderer startup and local requests; no asset errors are suppressed. Remaining axe incomplete findings require manual review.

On macOS ARM64 the owner observed Playwright 1.58.2 extraction hang with Node 26.13.0 and successfully executed the full matrix with Node 24.15.0. Keep pinned tooling and use the explicit runtime workaround:

```sh
npx --yes --package=node@24.15.0 -- node ./node_modules/playwright/cli.js install --only-shell chromium firefox webkit
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs
```

Do not treat baseline passes as candidate evidence. Full fresh-build 16/16 execution still required.

### L2.3 isolated implementation validation

Four new native Node tests passed on Node 22.16. Exact helper, test and stylesheet bytes matched candidate Git blob hashes; the UI binding test used the three verbatim relevant CSS rules rather than the full UI module. All 24 measured token pairs meet 4.5:1 (minimum 4.94:1); tests retain ERR_ABORTED and HTTP 404 failures, reject pending request timeout and enforce settle/reset/reload/settle ordering. The event-based tests are not a reproduction in a real browser. Full project build and browser execution were not available in this implementation environment. Browser confirmation of the timing hypothesis and axe/control checks remains required.


## L2.4 final certification (supersedes historical pending results)

The owner executed the complete matrix on `b3d3457539fa56ab9eeb780dc5aa572b0459e6f7` using the documented Node 24.15.0 workaround. [Archived report](evidence/l2/96517d27-7f77-4b74-b520-a5977b4f1199.json): 16/16 PASS, verified commit/tree/fingerprint, no failed/missing scenarios or setup/gate issues. All 18 axe scans reported zero detected violations, 30 computed control checks passed; nine incomplete rule instances remain manual review (close glyph and stars). Existing merged-main CI [49195404085](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49195404085) passed. Certification is scoped to the tested commit, not future changes or full WCAG compliance. See [L3 baseline and acceptance protocol](L3-PERFORMANCE-BASELINE.md).


## L3.1 keyboard and accessibility candidate

See [L3.1 implementation and manual acceptance](L3-ACCESSIBILITY.md). The existing accessibility case retains the six prior scan states and now exercises seven modal states with 20 forward/reverse complete traversal cycles, keyboard-only onboarding and lesson actions, focus indicators/restoration, named scroll regions, star count/contrast, effective reduced-motion changes, and 720x450 CSS viewport reflow proxy. Existing 16 scenario IDs, axe tags, storage/progression assertions and certification/provenance gates are unchanged. Actual browser zoom 200% and screen reader validation require manual evidence. Candidate full matrix not yet executed.


## L3.1 owner acceptance review

Owner reports 16/16 for merged `562bb7ebb3f732e22ee4857b148e5f0f4c816ab1` and 5/5 manual PASS ([attestation](evidence/l3/l3-1-owner-manual-attestation-562bb7e.md)). Matching run-ID JSON unavailable for review. No new certification asserted; retain exact matrix, verdict and provenance checks, verify expanded accessibility records and incomplete findings when supplied. Historical L2 report remains scoped to its own commit.


## L3.1.1 focus compatibility

[Baseline and remediation](L3-1-1-WEBKIT-FOCUS.md): 15/16 on `2db897c`; actual focus, traversal order, visibility, 3px solid ring and >=3:1 ring contrast required independently of UA heuristic. Retain matrix, axe tags, 33 scans, 840 cycles, provenance. Candidate NOT RUN in browsers.


## L3.1.2 — Full automated recertification

[Archived report](evidence/l3/db45bdee-8512-4063-b70b-afa18c0b69c8.json) for `b9d9ca7836fac9ba4426ed1a3f39408fdf05806f`: 16/16 PASS, verified fresh-build provenance, no setup/verdict issues, 33 scans, 840 traversal cycles, 3,360 presses, zero escapes/axe violations, 66 computed contrast checks PASS. [Exact evidence and incomplete dispositions](L3-1-2-ACCESSIBILITY-EVIDENCE.md) retain all 24 incomplete rule/42 node instances and original manual attestations. Focused corrected-revision visual recheck remains PENDING. Certification scoped to tested revision; do not reuse as future revision evidence.
