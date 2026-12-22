# L3.0 — Certification closure and performance baseline

Status: L2 closed for the exact tested application revision; L3.0 evidence/protocol prepared for review. **L3 performance measurements are pending.** This document sets proposed engineering acceptance budgets, not measured results or a public release authorization.

## 1. Immutable evidence and scope

- Tested commit: `b3d3457539fa56ab9eeb780dc5aa572b0459e6f7`; tree: `0484c0aa7a612360f69c29920c2afbf57a534da0`. PR [#14](https://github.com/ankit-parekh-io/fde-nexus-arena/pull/14) merged.
- Owner-supplied full matrix: [run 96517d27-7f77-4b74-b520-a5977b4f1199](evidence/l2/96517d27-7f77-4b74-b520-a5977b4f1199.json), completed 2026-12-14 02:05:14.105 UTC. Source is the owner's pasted JSON, not a new execution by the reviewer. Archived JSON is extracted from its Markdown fence with a single terminal newline. SHA-256 of archived JSON: `a0dfc0a9fe6960ed076e76dcd8454e2b0d6da77112dbd6e5eed45cb85becbe0f`.
- Build manifest SHA-256: `cd198546fe5190b65776b9a7e1add4d8edfb409028753f9d088ed6ffe3113534` (recomputed from compact JSON of ordered file entries); initial/final commit, tree and fingerprint match. The local runner verified artifact bytes; the reviewer did not retrieve those original bytes. This is local integrity evidence, not a signed third-party attestation.
- Lockfile SHA-256 reported: `b8fa9200ca1fbb262c7afc43cdf752c4efb0aef6a6a80bddd7de1cccb6cd0a41`.
- Existing [merged-main CI 49195404085](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49195404085) independently confirmed successful: 29/29 unit tests, curriculum consistency, typecheck/build and Chromium smoke, zero npm-reported vulnerabilities at that run. [PR CI 49195365026](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49195365026) also successful.
- Environment recorded by owner: darwin/arm64, Node 24.15.0, Playwright 1.58.2, axe-core 4.10.3. Chromium 145.0.7632.6, Firefox 146.0.1, WebKit 26.0. Exact OS version, available memory, thermals and hardware acceleration configuration were not captured by the report.
- Earlier report `3e920cb7-f16e-4c1b-b424-13c094262477` on `338f9b3` was 12/16. Four failures are superseded by this 16/16 run; historical results are not rewritten.

### L2 closure

| Finding | Disposition |
|---|---|
| L2-D01 duplicate/contradictory records | Closed: strict gate in L2.1 |
| L2-D02 stale build evidence | Closed: fresh committed build and verification in L2.1; owner run verified |
| L2-D03 reported text/control contrast | Closed in tested states: all axe scans zero violations; direct control checks passed |
| L2-D05 renderer request cancellation | Closed for the reproduced regression: Chromium storage passed without suppressing errors; one pass does not establish absence of all races |
| L2-D04 modal keyboard traversal | Open, L3.1; no claim of full keyboard containment |
| Remaining axe incomplete findings | Open, L3.1: close glyph and stars review; close button computed contrast passed |
| Browser install extraction hang | Workaround verified with Node 24.15.0; pinned tooling unchanged |

L2.1 evidence rules remain unchanged. L2.2 execution and L2.3 remediation are complete; L2.4 full matrix is PASS. L3 changes require fresh evidence at their own tested commit; do not relabel this report as a run on a later commit.

## 2. Measured baseline (from the archived report)

| Metric | Observed value | Interpretation |
|---|---:|---|
| Required unique passing scenarios | 16/16 | Chromium 6, Firefox 5, WebKit 5 |
| Complete real UI journey | 37 levels / 66 checks / 1,585 XP / 5 ranks per engine | No progress fixtures; 3 replay cases each |
| Accessibility scans | 18; 0 detected violations | Six states per engine; not WCAG certification |
| Computed control contrast | 30/30 >= 4.5:1 | Minimum 4.98558:1; nine incomplete axe rule instances total |
| Storage scenarios | 3/3 | Reload, corrupt backup, denied storage and quota handling passed in every engine |
| Mobile | 3/3 | Emulated 390x844, 844x390, 320x568; not physical-device testing |
| Native renderer | 3/3 | Chromium WebGL 2, Firefox WebGPU, WebKit WebGL 2 |
| Real 3D graphics | 1/1 | Chromium building/level picking and camera zoom |
| Raw total build output | 1,126,914 bytes (1,100.50 KiB) | Seven manifest entries; uncompressed bytes, not network transfer |
| Raw JS total | 1,124,697 bytes | Five chunks; not initial download size |
| Main index JS | 272,062 bytes | Main bundle only |
| Renderer JS | 611,207 bytes | Largest chunk; 54.24% of raw output |
| Main JS + CSS + HTML | 274,279 bytes | Static subset, not measured startup payload |
| Sum of 16 scenario elapsed times | 154,408 ms | Excludes build/launch/other overhead; test duration, not UX latency |
| Journey elapsed (Chromium/Firefox/WebKit) | 50,601 / 35,171 / 23,472 ms | Includes automated interactions, fallback, assertions; not rendering speed |

### Explicit measurement gaps

| Metric | Baseline status |
|---|---|
| Cold/warm load to welcome and map ready, p50/p95 | NOT MEASURED |
| Frame intervals, FPS proxy, dropped-frame proportion | NOT MEASURED |
| CPU, memory pressure, peak browser-group RSS, retained growth | NOT MEASURED |
| JS heap, GPU memory, renderer-specific allocation | NOT MEASURED |
| Physical mobile rendering and touch performance | NOT MEASURED |
| Compressed transfer size, initial request bytes | NOT MEASURED |
| Serialized save bytes, load/write latency, 50-cycle recovery soak | NOT MEASURED |
| Screen-reader task completion and full modal traversal | NOT MEASURED |

A high CPU process snapshot during the software-rendered test is not a controlled performance measurement. Do not infer device FPS, total process memory or production loading performance from the regression report.

## 3. Reproducible free benchmark protocol

Collect the unoptimized baseline **before L3.2 changes**, on exact commit `b3d3457539fa56ab9eeb780dc5aa572b0459e6f7` or a clean detached worktree of it. Do not stash/delete existing user changes merely for benchmarks. Use separate fresh test profiles and a synthetic name (e.g. Benchmark Tester), never a real saved journey. No paid services.

### Environment and build

Record commit/tree, lock and artifact fingerprints, OS version, device model, CPU architecture, installed RAM, display refresh rate, browser version, viewport/DPR, power/Low Power Mode, memory pressure and thermal conditions. Target Apple Silicon 8 GB on mains power, normal browser hardware acceleration, all unrelated heavy apps closed. Run engines sequentially; let the machine cool between repeated runs. Record whether WebGPU/WebGL 2/fallback actually started; never pool native and software results.

```sh
git worktree add --detach ../fde-arena-l3-baseline b3d3457539fa56ab9eeb780dc5aa572b0459e6f7
cd ../fde-arena-l3-baseline
node --version
npm ci
npm run test:release:model
npm install --no-save --package-lock=false playwright@1.58.2 axe-core@4.10.3
npx --yes --package=node@24.15.0 -- node ./node_modules/playwright/cli.js install --only-shell chromium firefox webkit
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs
# Retain the full run-ID JSON and verify PASS. Run the same locked build for profiling.
git status --porcelain=v1 --untracked-files=all
npm run build
HOST_ROOT="$(mktemp -d)"
ln -s "$PWD/dist" "$HOST_ROOT/fde-nexus-arena"
python3 -m http.server 4173 --bind 127.0.0.1 --directory "$HOST_ROOT"
# After profiling, stop the server with Ctrl+C, then:
# rm "$HOST_ROOT/fde-nexus-arena"; rmdir "$HOST_ROOT"
```

Use Node 24.15.0 for the entire shell when practical; if using another supported Node, record it and use the proven explicit runtime for Playwright. The second build is a separate measurement build: fingerprint its dist using the same helper, and compare to the certified manifest before attributing performance evidence to it. From another terminal in the worktree:

```sh
node --input-type=module -e 'import {fingerprintDirectory} from "./scripts/release-provenance.mjs"; console.log(JSON.stringify(await fingerprintDirectory("dist"),null,2))'
```

The static preview above requires Python 3, uses the actual production subdirectory without SPA rewriting, and does not change the certified build. Serve only localhost, navigate to `http://127.0.0.1:4173/fde-nexus-arena/?debug`. Use a fresh dedicated browser profile and the standard browser for native performance; do not force SwiftShader. Record actual renderer via `window.__fde?.engine?.backend` (read only). Debug information is observation only, not direct state manipulation. If native rendering fails, explicitly label fallback and collect separately. A software run is optional diagnostic, not the native acceptance cohort. For explicit fallback P07, use a separate headed Playwright context and the same pre-navigation graphics denial as the release harness (below). Do not leave the preview server running after measurements.

Explicit fallback session (run in the worktree while the static server is running; use an already installed full Chromium browser, not the headless shell; if absent, install Chromium using Node 24.15.0 without the --only-shell option, or record the cohort blocked):

```sh
npx --yes --package=node@24.15.0 -- node --input-type=module <<'EOF'
import { chromium } from 'playwright';
const browser=await chromium.launch({headless:false});
try {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true});
  await context.addInitScript(()=>{
    Object.defineProperty(navigator,'gpu',{configurable:true,value:undefined});
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return ['webgpu','webgl2','webgl','experimental-webgl'].includes(type)?null:original.call(this,type,...args);
    };
  });
  const page=await context.newPage();
  const fallback=page.waitForEvent('console',{predicate:m=>m.text().includes('3D campus unavailable'),timeout:30000});
  await page.goto('http://127.0.0.1:4173/fde-nexus-arena/?debug');
  await fallback;
  if(await page.locator('body').getAttribute('data-rendering')!=='fallback'||await page.locator('#scene').isVisible())throw Error('Fallback not verified');
  console.log('Fallback verified. Collect P07 samples; close the browser when done.');
  await new Promise(resolve=>browser.on('disconnected',resolve));
} finally { if(browser.isConnected())await browser.close(); }
EOF
```

Repeat with the other specified viewport dimensions in separate contexts; keep native and fallback results separate.

### Workloads and sample plan

| ID | Workload | Measurement method |
|---|---|---|
| P01 | Cold initial welcome, onboard to first map | Five fresh-profile runs; DevTools Performance/Network trace; navigation start to visible usable welcome and click Open the map to usable map; separately record renderer-ready when observed |
| P02 | Warm reload and saved map | Five reloads after first lesson; elapsed navigation to map visible and ready; validate exact save before/after |
| P03 | Native idle map | Three 30-second rAF samples after 10-second warm-up, 1440x900 CSS px, record DPR and refresh rate |
| P04 | Native interaction | Three 30-second samples; every 5 s cycle zoom in/out, pan, reset, select first unlocked level with real UI; measure click-to-next-paint proxy from trace; record errors |
| P05 | Lesson and hidden tab | Three 30-second samples while lesson open, and hidden tab; measure OS CPU/RSS, compare against native idle; verify renderer pauses, do not use hidden-tab rAF as FPS |
| P06 | Low-memory soak | 10 min; repeat open/close lesson and map zoom/reset once every 30 s (20 cycles); measure process group RSS after warmup, every minute, and after 60 s settled idle; record crash, swap and memory pressure |
| P07 | Fallback and mobile | repeat startup, navigation and 30-second interaction samples on explicit 2D fallback and emulated 390x844, 844x390, 320x568; record physical phone separately if available |
| P08 | Accessibility | axe six existing states per engine; manual Tab/Shift+Tab, Enter/Space, Escape, focus visible/return, screen-reader announcement, 200% zoom, reduced motion and stars review |
| P09 | Persistence | use actual UI to complete first level; 50 reload cycles with exact record checks; replay, theme persistence, corrupt backup, denied and quota tests in separate fresh profiles. Repeat with full 37-level save from real journey. Record bytes and timing without saving private profile data |

For P03/P04/P07, run this DevTools console snippet on visible foreground page, close DevTools if using remote inspection or keep its docking state identical across cohorts. Use an undocked console where possible; do not let the console obscure the campus. rAF measures callback intervals, not actual GPU presentation. Do not sample with hidden tabs; discard explicitly invalid runs (tab hidden, monitor changes, thermal interruption) with reason, not statistical outliers.

```js
(async () => {
  const samples = [];
  const started = performance.now();
  let last = null;
  let hidden = document.hidden, timedOut = false;
  if (hidden) return {status:"INVALID",reason:"hidden at start"};
  await new Promise(resolve => {
    let raf = 0, timer = 0;
    const finish = () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHidden);
      resolve();
    };
    const onHidden = () => { if (document.hidden) { hidden = true; finish(); } };
    document.addEventListener("visibilitychange", onHidden);
    timer = setTimeout(() => { timedOut = true; finish(); }, 35000);
    function frame(t) {
      if (last !== null) samples.push(t-last);
      last = t;
      if (performance.now()-started < 30000) raf=requestAnimationFrame(frame);
      else finish();
    }
    raf=requestAnimationFrame(frame);
  });
  if (hidden || timedOut || !samples.length) return {status:"INVALID",reason:"hidden, sampling timeout or no samples"};
  const sorted = [...samples].sort((a,b)=>a-b);
  const q = p => sorted[Math.max(0,Math.ceil(sorted.length*p)-1)];
  return {status:"MEASURED",backend:window.__fde?.engine?.backend??"fallback or unknown",
    viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,
    samples:samples.length,elapsedMs:performance.now()-started,p50Ms:q(.5),p95Ms:q(.95),
    fpsProxy:1000*samples.length/samples.reduce((a,b)=>a+b,0),
    over50msPercent:100*samples.filter(x=>x>50).length/samples.length,
    intervalsMs:samples};
})();
```

For memory use Activity Monitor or `ps -axo pid,ppid,rss,%cpu,command` on macOS (RSS in KiB). Use one dedicated browser session; identify its root PID and all descendant renderer, utility and GPU processes; sum their RSS at each sample. Do not sum unrelated browser instances or count the Node build process. RSS sums may double-count shared pages and are a consistent **proxy**, not physical memory or GPU allocation. Record Activity Monitor memory pressure and swap separately. If process ownership cannot be reliably isolated, mark metric UNAVAILABLE rather than report an inaccurate number. Browser heap tools may supplement but not replace process RSS; unsupported heap/GPU metrics remain UNAVAILABLE.

For persistence byte measurement, use the existing version-1 save in the dedicated test profile. A read-only snippet:
```js
(() => {
  const raw=localStorage.getItem("fde-arena:journey");
  return raw===null ? {status:"NO_SAVE"} : {
    bytes:new TextEncoder().encode(raw).length,
    version:JSON.parse(raw).version,
    levels:Object.keys(JSON.parse(raw).levels).length
  };
})();
```
Measure UI-triggered save/load latency from traces or a future opt-in instrumented benchmark; do not fabricate a write timing from this read-only snippet. Fault injection must use dedicated disposable profiles; never wipe personal localStorage. Keep exact save assertions in the release harness.

Record all raw samples, timestamps, profiles and traces in ignored `test-results/l3/` or outside checkout, and archive sanitized result summaries by PR. Record 5-run median and nearest-rank p95 (small sample, descriptive only); for frame workloads report per-run p50/p95, FPS proxy and >50ms rate, then median of each per-run metric; also retain worst run. For fair before/after use same machine, viewport, DPR, browser/backend, power conditions and workload; do not mix distinct cohorts. Failed/blocked or unsupported measurements must be explicit; no missing values as zero. Bundle measurement uses raw bytes from manifest, and optionally gzip via deterministic compression of actual files, not inferred from raw sizes. Keep scenario timings separate.

## 4. Proposed acceptance gates (targets, not measured)

These are initial engineering budgets chosen for review. Establish real baseline first; if a budget is impractical, document the measured gap and request explicit owner approval of a revised budget rather than silently changing it.

| Milestone | Gate |
|---|---|
| L3.1 accessibility | 16/16 existing scenarios; zero detected axe violations in all 18 existing scans (retain or expand them); direct control contrast >=4.5:1; manual disposition for all nine incomplete instances; keyboard task completion in all three engines, 20 forward/reverse Tab cycles per modal state with no focus escaping, Escape/return-focus works, visible focus, reduced motion, 200% zoom and screen-reader walkthrough with no critical blocker. Record screenshots/trace and unresolved findings; not a WCAG certificate. |
| L3.2 performance | Complete P01–P07 on named 8 GB target before and after; native idle median FPS proxy >=30 and median per-run p95 <=50 ms; native interaction median FPS proxy >=30 and >50 ms intervals <=10%; map-ready median <=2 s warm / <=5 s cold on localhost; click-to-next-paint proxy median <=150 ms; peak sampled dedicated browser-group RSS <=1,228,800 KiB (1.17 GiB / 1,200 MiB); settled RSS growth <=102,400 KiB (100 MiB) over 10 min and no crash/sustained severe memory pressure; no worse than matched baseline by >10% for comparable medians (allow 5 ms absolute tolerance for frame/interaction timing), unless owner accepts measured trade-off. No required native graphics or fallback regression. |
| L3.3 persistence | P09 across engines, 50 reloads each with no lost/duplicate XP or changed valid records, version-1 compatibility, all 3 storage scenarios pass, separate corrupt/denial/quota fixtures; save size <=32 KiB at full 37 levels and no >10% regression vs measured baseline; measure load/write latency with opt-in instrumentation, target p95 <=20 ms per local operation in 50 samples; recovery and backup behavior documented. |
| L3.4 integrated acceptance | Existing 29 unit checks and all applicable native regression tests pass; 16/16 fresh-build matrix against final commit, zero gate issues and setup errors; raw build budget <=1,239,605 bytes (110% of baseline rounded down), JS <=1,237,166 bytes (110% rounded down), no unapproved budget regressions; matched performance/persistence evidence reviewed, L3.1 manual findings disposition, no critical/high release-blocking defects; no new workflow or paid service. |

If native rendering on a real device is not available, record explicitly blocked performance cohort and retain fallback functionality. Do not claim L3.2/L3.4 performance acceptance from fallback alone. Accessibility review of decorative stars includes visual contrast where information is conveyed and confirmation that the level's accessible name conveys the same earned-star count.

## 5. Evidence record template

Store one JSON or CSV record per cohort/run with: run ID, UTC date, commit/tree, lock hash, manifest fingerprint, hardware/OS/RAM, browser/version/backend, viewport/DPR, refresh rate, power/thermal notes, workload ID, repeat index, status (MEASURED/BLOCKED/UNAVAILABLE/INVALID), raw samples or trace path, units, summary statistic, errors/notes. Keep user identifiers out. Preserve original measurements and label any derivations. A threshold is not a result.

L3.0 delivers the measured L2 functional/bundle baseline and measurement protocol. Review validation: archived JSON compared byte-for-byte after Markdown fence removal, Git blob identity checked independently, manifest SHA-256 recalculated, exact committed releaseVerdict re-evaluated against all 16 results, and existing CI logs inspected. Benchmark snippets are authored protocols, not measured results. The missing performance, memory and persistence timing values must be collected before related optimization/acceptance; no performance claims or code changes are made here.


## L3.2-A implementation update

The latest certified unoptimized application is b9d9ca7 (archived L3.1.2 report), superseding the historical L2 build for matched L3.2 comparisons without changing its proposed budgets. See [opt-in device benchmark](L3-2-A-DEVICE-BENCHMARK.md) for actual measurement protocol and explicit proxy limitations. All device measurements remain NOT MEASURED until owner executes it. Visual recheck remains pending.
