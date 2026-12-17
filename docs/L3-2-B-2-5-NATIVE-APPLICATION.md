# L3.2-B.2.5 — Native application integration

Status: integration implemented, actual certified application target execution PENDING. No device performance acceptance, renderer modifications or weakened gates.

## Owner evidence

[Exact MacBook standalone native visibility report](evidence/l3/e4b1793d-79c2-4589-ac96-a3bb741e3adf.json), 2026-12-14T13:14:20.529Z–13:14:29.882Z. PR 23 merged at 20c6e94410075edfafa4ff5d0c2d8cb34af91f02, tree 7683c20b80f4a802374849f18a6bfd779de280f6. Uploaded Markdown 11630 bytes SHA-256 e58cb5f1f8edab48da4e510ebc5653a74df818d60c873ee4b206fb7a93dc8ae5; fence-stripped JSON with terminal newline 11622 bytes SHA-256 5d25afa09e8bc5ccfb188aef6c3932b870ccc409b60f36f3ab64d7bd8bb158bb, Git blob 9e91d690e3065fed4a8bef0aed70465485a10794. No values altered. Owner report lacks commit/tree fields; merge verified separately, not invented in report. Darwin arm64, Node 24.15.0, Chrome 145.0.7632.6, both methods passed: tab switch 2003.677458ms host hold/2048.6ms trusted event interval; minimize 2008.382875ms host hold/2654ms trusted event interval. Four trusted events, exit 0, profile removed, zero errors. Blank-page only. Previous failed reports, successful samples, original 16/16 and manual evidence unchanged.

## Integration workstreams

- I1 archive exact owner report and independently verified merge.
- I2 use the existing freshBuild and verified loopback server, same artifact fingerprint and release certification gate; independent temporary Chromium receives only verified manifest URLs via CDP Fetch interception, with optional local favicon request; track local response errors, page exceptions and failed loads. No direct Playwright initialization, no visibility emulation, no extra dependencies. CDP transport now supports event subscription.
- I3 real CDP mouse and text input against visible UI, read-only shadow DOM selection, first lesson/check answers derived from verified curriculum. Require map/renderer backend/browser version/viewport/DPR/color/motion match. Verify first lesson record and exact synthetic version-1 save against Playwright's actual UI-completed save. No progress seeding.
- I4–I5 genuine same-window tab switch with trusted visibility event observer and existing runHiddenPause exact elapsed/hold/resume gates; one 2s native preflight, three 30s full hidden windows with 10s warmup, fixed method, no fallback to synthetic evidence. Verify exact save and matched map state after each interval.
- I6 close Playwright before independent process launch. Record native process-root descendant RSS/CPU separately, sample at start/end and every 5s during setup/hidden windows; native samples never enter Playwright processSamples or summary. Separate existing 1200 MiB absolute ceiling for independent peak, same 10% relative allowance comparing like-for-like native peaks only. No cross-adapter idle-vs-hidden CPU reduction claim or memory pooling.
- I7 Protocol 4, all eight cohorts and existing 5/5 startups, three 30s frame/lesson/hidden windows, ten-minute soak/60s settle, all original budget values and environmental checks unchanged. Chromium hidden phase now follows Playwright soak/cleanup; independent browser real onboarding repeated. Other engines retain prior genuine visibility requirement and may block. Full measurement gate recomputes native proof from recorded raw data; checks exact build fingerprint, saved hash, browser/backend, viewport/DPR, clean process/profile cleanup, three records and journals; missing/inconsistent evidence fails. Future candidate requires protocol 4 matching native method and separate peak comparison, fresh exact-revision 16/16; no old protocol data promoted. Short diagnostic never certifies. Outstanding visual recheck and actual pressure review remain pending.
- I8 isolated and real available validation below.

## Validation and blocker

Three isolated Node 22.16 tests passed on exact new module/test source (Git blobs b64780899ea20d5dd4397fd67cd2719c702f2385 and 1f8428ea3e4f0a6d61caad7796872641bfaf92e6); test dependencies locally included extracted processGroup/expectedRecord functions and exact existing visibility helper. Tests exercise validation and reject mixed process IDs, altered provenance, missing windows, changed save, bad cleanup and missing events. New native application module node --check passed; full runner parsed with module-wrapper adaptation. Updated transport (blob 0fb9adc4954d3dbbf351ebfd652d681a5207b0bf) real headed Linux Chromium 144 standalone probe run 016b3a71-7a5a-45d4-a4d3-a22d3f62892e passed both methods, host holds 2004.943118/2002.750663ms, trusted intervals 2048.3/2005.8ms, exit 0 and profile removed. Attempted separate local UI fixture integration; Chromium rejected navigation with net::ERR_BLOCKED_BY_ADMINISTRATOR, before onboarding, clean process exit. No attempt to circumvent browser policy. Network checkout unavailable (DNS); no full application build/browser run by implementer. The extracted fixtures and blank-page probes do not establish actual renderer behavior. No synthetic measurements. The direct CDP UI selectors, native asset loading and GPU/backend match must be validated on target; failure blocks full acceptance.

## Owner execution

After review/merge, from clean main with pinned Node and Playwright Chromium already installed:
```sh
git switch main
git pull --ff-only origin main
npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --diagnostic=native-desktop
open test-results/l3/diagnostic-report.json
```
Require diagnosticStatus PASS, DIAGNOSTIC_ONLY_NOT_CERTIFIED, final verified provenance, nativeVisibility PASS with genuine renderer stop/resume and exact save and process identity. If successful run full protocol 4 only with AC, Low Power Mode off, actual refresh and conditions confirmation (example --conditions-confirmed --refresh-hz=60 if true). Retain raw reports. Review native and Playwright RSS separately. No optimization or public release until acceptance evidence reviewed.
