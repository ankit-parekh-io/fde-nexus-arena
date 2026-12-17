# L3.2-A — Device performance benchmarking infrastructure

Status: implementation only, **device measurements NOT RUN**. No renderer, application source, accessibility evidence, release verdict, dependencies or workflow modifications. The target is macOS arm64 with 8 GiB RAM. Use a dedicated, headed, pinned Playwright browser, not a pre-existing personal profile. Browser process root is obtained from BrowserServer.process(), descendant RSS/CPU from macOS ps; no process names guessed, no unrelated apps killed.

## Run the baseline on the MacBook

From a clean checkout of merged L3.2-A main, with the existing pinned Playwright 1.58.2 release tooling installed:

```sh
npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --install-browser
```

The command also executes all five existing native release test suites plus the performance model suite before building. The explicit install flag installs the full selected headed browser (not just a headless shell); if already installed it is reused. No paid service or cloud execution. Existing npm registry access is needed by freshBuild. If Playwright is missing, install the existing release tooling with `npm install --no-save --package-lock=false playwright@1.58.2 axe-core@4.10.3`. Close unrelated heavy applications, connect AC, turn off Low Power Mode and avoid display/thermal changes. To record known conditions, add `--conditions-confirmed --refresh-hz=60` **only if actually true**, substituting the actual refresh rate. A run without confirmed metadata still collects measurements, but cannot qualify as a matched comparison baseline. Use the two flags on the first baseline if known; otherwise retain it as diagnostic evidence. Default DPR 2 is explicit emulation; use --dpr=1 only for a deliberately separate cohort. The default is headed Chromium; --browser=firefox or --browser=webkit runs another independent cohort set. Do not combine them. The full run takes multiple tens of minutes or longer; it performs all repetitions sequentially, including a full 10-minute soak and 60-second settle. Ctrl-C aborts; no success is inferred from partial reports. Do not use a personal browser or manipulate the benchmark window while running.

Reports: ignored `test-results/l3/report.json` and unique run-ID JSON. RUNNING/INCOMPLETE checkpoints are written atomically. The run-ID report is updated only by its own run. Upload the final JSON; incomplete runs are retained, not substituted with zeroes. Baseline budget FAIL is valid data, not an instruction to change budgets. Any incomplete workload, setup error, changed build, failed request, page crash or unverifiable browser process sample prevents a complete measurement verdict.

## Protocol mapping

| Workstream | Implementation | Evidence |
|---|---|---|
| A1/P01/P02 | Five fresh headed browser profiles per cohort; real onboarding; visible enabled map plus settled renderer/assets; first lesson completed through real UI; five warm reloads | Welcome, cold Open the map-to-ready, renderer observation, warm reload-to-ready timing, navigation resource entries, exact version-1 save check |
| A2/P03 | Three 30s foreground native idle rAF windows after 10s warm-up | Raw intervals, nearest-rank p50/p95, FPS proxy, >50ms rate, per-run and median/worst summaries |
| A3/P04 | Three 30s windows; six cycles each scheduled 5s apart; actual zoom in/out, pan, reset and level open/close; verify camera movement | Event-to-double-rAF proxy, raw click latencies, frame intervals, cadence failures retained |
| A4 | Dedicated browser root and recursive descendants sampled every 5s, start/end; conditions before/after | RSS KiB sum, CPU percent sum, sample counts, thermal/swap/memory-pressure query outputs; not physical/GPU allocation |
| A5/P05 | Three 30s lesson-open and three 30s hidden-tab windows, compare with native idle process samples | Read-only existing debug engine running/elapsed checks; no hidden-tab FPS; actual resume required |
| A6/P06 | 20 scheduled cycles, one per 30s for 10min; 10s warm-up and 60s settled idle | RSS/CPU samples, minute observations including pressure/swap, raw signed and nonnegative growth, exact synthetic save checks |
| A7/P07 | Separate native and forced-fallback cohorts at 390x844, 844x390, 320x568 plus desktop fallback; five cold/five warm/three interaction runs each | Real UI, distinct backend, viewport, touch and DPR, fallback verified by terminal warning and hidden canvas; not physical phone testing |
| A8 | Fresh committed snapshot, verified asset bytes on localhost, immutable certified application fingerprint, reports and absolute budgets; matched candidate comparison | Exact commit/tree/lock/fingerprint before and after, owner full release certification, raw measurements, budget/comparison status |

The benchmark uses existing ?debug observation only, never directly changes app progress, camera or engine state. Explicit fallback is injected only in disposable contexts before navigation, as in the release suite. No personal save contents or system command lines/serial numbers are collected. No external browser requests are permitted. The same no-store server and interception are used in all cohorts: warm means saved-profile reload, **not HTTP cache warmed**. Cold starts do not flush OS caches. Node/Playwright readiness timing includes automation overhead; event-to-double-rAF measures opportunity to paint, not actual presentation or input-to-photon. rAF is callback cadence, not GPU FPS. RSS sums can double-count shared pages; samples may miss transient peaks. CPU sum may exceed 100%. Chromium's default background throttling suppression flags are removed to exercise real hidden-tab behavior. If visibility, native renderer, process ownership, cadence or a required mobile action cannot be verified, mark incomplete rather than silently switching backend or workload.

Raw resource timings and frame intervals retained; no DevTools Performance trace is captured by this runner (avoids measurement perturbation). Optional manual DevTools/Activity Monitor traces may supplement, not replace, the measured cohort. The memory pressure query is supplementary and may be unavailable; actual pressure/thermal review and confirmation of no sustained severe pressure remain owner review. GPU memory, JS heap, physical mobile and actual display presentation are explicitly unavailable/not measured. P08 accessibility and P09 persistence remain separate release tasks. Original M01–M05 attestation and the M01/M05 visual delta remain unchanged and pending as documented.

## Provenance and gates

Baseline requires the exact archived 16/16 report on application revision b9d9ca7, lock hash and artifact fingerprint `8ad1035738fd524379c6d3ca94f7e082ca9b92292f9eab8ab5b9f502a2e4695a`. Documentation/tooling successor commit is recorded separately. It must generate identical built bytes; no old dist served. Existing releaseVerdict independently evaluated, expanded accessibility evidence checked, no changes to release scripts or gate. Future candidate mode requires a fresh full certification on the exact candidate commit/tree and matching artifact bytes plus an existing complete baseline report:

```sh
npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --mode=candidate --certification=test-results/release-regression/report.json --compare=test-results/l3/BASELINE-RUN-ID.json --conditions-confirmed --refresh-hz=60
```

Use actual refresh rate and matching browser/DPR. Candidate comparison recomputes metrics from both reports' raw records, requires matching cohorts and recorded conditions, applies the 10% regression allowance (minimum 5ms for idle p95 and click latency), and reports missing/unmatched data rather than accepting it. Absolute targets apply to the primary native desktop cohort per L3.0. P07 cohorts receive separate relative comparisons, not native budget substitution. Baseline measurement status, absolute budget status, comparison status, environment/pressure/manual review and release certification are distinct. A baseline may be complete with budget failures; candidate measurements cannot imply unconditional release acceptance. Retain every required cohort, no outlier deletion. Do not start optimization until baseline evidence reviewed and outstanding visual recheck tracked. L3.4 integrated acceptance still requires fresh 16/16, original raw bundle budgets and manual dispositions.

## Isolated validation

Six Node 22.16 native calculation tests passed in isolation: nearest-rank quantile, frame metrics, process group filtering/malformed samples, absolute budgets, relative tolerance and cohort mismatch. Exact tested model/test Git blobs 764e909a2e6c40da8d655c68bfae782f04cb71c0 and 95c923ce709dc27f5888b649542e3315b6c695f7. Runner parsed with module-wrapper adaptation; headed target execution, full project build and actual MacBook measurements NOT RUN by implementer. Local model test: `npm run test:performance`. No benchmark measurements are fabricated.

## L3.2-B.1 reliability update (supersedes earlier run commands)

See [reliability and diagnostic instructions](L3-2-B-1-BENCHMARK-RELIABILITY.md). Protocol 2, full runs now require actual AC and Low Power Mode off plus confirmed refresh/conditions. Run --diagnostic=native-desktop first; diagnostic report separate. Full eight-cohort short preflights required before long workloads. Old protocol 1 incomplete battery-powered run retained as historical evidence, not comparable acceptance baseline. No budget changes.
