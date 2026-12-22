# L3.1.2 — Final accessibility evidence closure

**Disposition: AUTOMATED_CERTIFIED / OWNER_MANUAL_ATTESTATIONS_PRESERVED / FOCUSED_VISUAL_RECHECK_PENDING.** This records completed automated acceptance, not a full WCAG certificate or unconditional manual closure. No new execution is asserted in this documentation-only change.

## Exact-revision evidence

- Tested merged PR #18: `b9d9ca7836fac9ba4426ed1a3f39408fdf05806f`, tree `51c801e70398251478f6015b4852e8636ecfb9ad`.
- [Owner full report](evidence/l3/db45bdee-8512-4063-b70b-afa18c0b69c8.json), run ID `db45bdee-8512-4063-b70b-afa18c0b69c8`, completed 2026-12-14T03:57:14.916Z; Node 24.15.0, darwin arm64, Playwright 1.58.2, axe-core 4.10.3.
- Archived JSON extracted from the submitted Markdown fences, trimmed and terminated by one newline; no JSON values edited or redacted. 50,133 bytes; SHA-256 `b8a2e4d401b13a9e39f5651d143b9c047f40cffb2c09d7d851336a83d39e71b0`; Git blob `e0b1fdfe7e0f0ee7cc8379a1ab5597d68ffeb782`.
- Independently recalculated ordered manifest SHA-256 `8ad1035738fd524379c6d3ca94f7e082ca9b92292f9eab8ab5b9f502a2e4695a`; matches initial and final report fingerprint. Initial/final commit and tree match verified merged main; reported lockfile SHA-256 `b8fa9200ca1fbb262c7afc43cdf752c4efb0aef6a6a80bddd7de1cccb6cd0a41`. Report internally consistent; actual local artifact bytes were verified by the owner's runner, not independently retrieved by this reviewer.
- Re-evaluated the exact committed releaseVerdict function against the full required matrix: PASS, no missing, duplicate, unexpected, failed or invalid results; zero setup errors, verified provenance, state complete. Independently counted per-state records from original JSON. [Merged-main CI 49208149372](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49208149372) completed successfully on the tested revision.
- Prior failed run [4a57f79d-c0fd-454f-ac38-e84c55e61cc1](evidence/l3/4a57f79d-c0fd-454f-ac38-e84c55e61cc1.json) (15/16 at 2db897c) remains historical evidence. Targeted WebKit run 2509c5a3-92cd-49f9-be53-51de92e87667 was owner-supplied earlier and passed its selected scenario; its overall NOT_CERTIFIED was expected for a filtered run. Full archived report supersedes earlier pending automated statuses without rewriting historical reports.

## Acceptance matrix

| Metric | Chromium 145.0.7632.6 | Firefox 146.0.1 | WebKit 26.0 | Total |
|---|---:|---:|---:|---:|
| Required browser scenarios passing | 6/6 | 5/5 | 5/5 | 16/16 |
| Axe scans completed | 11 | 11 | 11 | 33 |
| Modal state records | 7 | 7 | 7 | 21 |
| Forward cycles | 140 | 140 | 140 | 420 |
| Reverse cycles | 140 | 140 | 140 | 420 |
| Complete traversal cycles | 280 | 280 | 280 | 840 |
| Tab/Shift+Tab presses | 1,120 | 1,120 | 1,120 | 3,360 |
| Focus escapes | 0 | 0 | 0 | 0 |
| Detected axe violations | 0 | 0 | 0 | 0 |
| Direct contrast checks passing | 22/22 | 22/22 | 22/22 | 66/66 |
| Incomplete rule instances | 8 | 8 | 8 | 24 |
| Incomplete node instances | 14 | 14 | 14 | 42 |
| UA focus-visible false | 0 | 0 | 1,000 | 1,000 |
| Minimum computed outline contrast | 11.39723 | 11.39723 | 11.39723 | 11.39723 |
| Minimum computed text/control contrast | 4.98558 | 4.98558 | 4.98558 | 4.98558 |

All 21 state records show 20 forward and 20 reverse complete cycles, with expected control counts and 40 times control count key presses. All three engines passed keyboard onboarding, return-focus and five reduced-motion state checks plus two 720x450 reflow proxies. A viewport proxy is not actual browser 200% zoom. Full real UI journeys retain 37 levels, 66 checks, 5 ranks, maximum 1,585 XP, three replays, no fixture progress; storage recovery/denial/quota and mobile scenarios pass. Native backends Chromium WebGL 2, Firefox WebGPU, WebKit WebGL 2; Chromium real building/level picking and camera zoom pass. L2-D04 and L3-D01 are closed in automated tested scope only: WebKit's heuristic was false for 1,000 dark-state traversals but actual focus and qualifying ring assertions passed. The recorded count is evidence of heuristic behavior, not pixel-level proof of unclipped focus.

## Incomplete contrast findings — disposition by scan and target

All 42 node instances are color-contrast incompletes, not confirmed violations. Each row below occurs once in each of the three engines; 14 rows x 3 = 42 instances, across 8 rule instances per engine. Measurements are matched by control/theme or completion gradient endpoint, not individual sampled pixels. Close glyph direct measurements were taken at intro in both themes, not repeated for every dark modal state; residual per-state visual review remains pending.

| Scan | Target | Instances | Supporting minimum ratio | Disposition |
|---|---|---:|---:|---|
| lesson-light | .close-level | 3 | 11.85771 | Direct intro color PASS |
| lesson-dark | .close-level | 3 | 11.51568 | Direct intro color PASS |
| question-dark | .close-level | 3 | 11.51568 | Same dark control; intro measurement PASS |
| wrong-answer-dark | .close-level | 3 | 11.51568 | Same dark control; intro measurement PASS |
| correct-answer-dark | .close-level | 3 | 11.51568 | Same dark control; intro measurement PASS |
| completed-dark | .close-level | 3 | 11.51568 | Same dark control; intro measurement PASS |
| completed-dark | h3 | 3 | 5.55546 | Both opaque gradient endpoint checks PASS |
| completed-dark | .big-stars > .stars[aria-hidden="true"] | 3 | 5.55546 | Both endpoint checks PASS |
| completed-dark | .big-stars > .stars[aria-hidden="true"] > .off | 3 | 5.55546 | Both endpoint checks PASS |
| completed-dark | .done > p:nth-child(3) | 3 | 6.52619 | XP/feedback text, both endpoint checks PASS |
| map-dark-after-clear | .stars | 3 | 9.80279 | Direct dark map check PASS |
| map-dark-after-clear | .off | 3 | 9.80279 | Direct dark hollow star check PASS |
| map-light-after-clear | .stars | 3 | 6.88342 | Direct light map check PASS |
| map-light-after-clear | .off | 3 | 6.88342 | Direct light hollow star check PASS |

All groups are **COMPUTED_CONTRAST_PASS / VISUAL_DISPOSITION_PENDING** on this revision. Original axe records retained without filtering, suppression or relabeling as axe passes. Filled/hollow shape and equivalent accessible star count verified by runner; gradient endpoints checked, not every rendered pixel. No additional code remediation indicated by these measurements. Do not claim all axe findings cleared or independently observed manual review. New findings in future reports require review.

## Manual evidence and outstanding delta

Original [owner attestation](evidence/l3/l3-1-owner-manual-attestation-562bb7e.md) remains unchanged (blob `572d8038580317d2025679f0a52ba22236151866`), scoped to 562bb7e, not the corrected revision. M01 keyboard, M02 VoiceOver, M03 actual 200% zoom, M04 reduced motion and M05 visual accessibility: 5/5 owner-attested PASS, observations not recorded. No inference of device/browser/AT versions, screenshots or reruns. The automated report's manualScreenReader and actualBrowserZoom200 fields remain PENDING intentionally.

**M01/M05 delta: PENDING.** On b9d9ca7 or an application-identical documentation successor, use native Safari/WebKit with synthetic profile; inspect dark-intro forward/reverse traversal across close, transcript and continue, scrollable table and focus restoration; ensure solid ring visible, not clipped, and review close/stars/completion text in both themes and relevant states. Record exact revision, browser/OS, observed behavior and screenshots/trace where available, plus per-finding disposition. This reviewer did not witness the visual recheck. No full manual acceptance closure or public release authorization until outstanding visual evidence is addressed.

## Next phase boundary

L3.2 device benchmark collection may be prepared, but no optimization or performance acceptance is claimed here. Use the latest certified unoptimized implementation `b9d9ca7836fac9ba4426ed1a3f39408fdf05806f` for matched pre/post L3.2 comparisons, retaining the older L2 baseline as historical context; confirm the exact baseline and benchmark cohort in L3.2. Raw certified artifact size 1,130,552 bytes (JS 1,128,253 bytes); summed scenario elapsed time 128,457 ms is test runtime, not a device FPS/load/RSS measurement. Actual P01–P07 measurements remain pending. Keep all L3.3/L3.4 and public release gates unchanged; recertify future application revisions.
