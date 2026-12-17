# L3.2-B.2.1 — Native browser visibility remediation

Status: implementation candidate, 7 isolated orchestration tests PASS; native target MacBook diagnostic NOT RUN. No application or renderer changes. The underlying macOS visibility failure is not yet independently reproduced.

## Preserved evidence

- [Owner diagnostic](evidence/l3/f82084f0-ad25-4df6-8e5e-1ee869840c9d.json), protocol 2, commit 556485a315c84ad462307c6cb38ad88d4a14711c, tree d87026849c913648b171abf18ee865be91c06d4d, 2026-12-14T12:33:09.838Z–12:33:49.185Z. Uploaded Markdown 61,751 bytes, SHA-256 `75d40e99fc6a2d4ace4d71d6908ea829decf6d9b046014ef3e75a15ee8e68cd7`; exact fence-stripped JSON with terminal newline 61,743 bytes, SHA-256 `a45edc79b6c7c756bc995ba8b04d1abbd5b32082f23d4bdc06757ef958336b40`, Git blob `bfa9de3cd4c21b628fea6198079a04325bcf17c9`. No JSON values changed.
- 24/24 journaled actions, zero navigation corrections; actual o2 target stable. Cold map 378.274ms, warm 585.762ms, 179-byte exact save, 594 idle and 600 interaction intervals, FPS proxies 59.4821 and 59.9826, p95 17.5 and 17.4ms, 12 measured clicks, peak sampled 802144 KiB. Short battery diagnostic, not acceptance baseline.
- Lesson-open pause: elapsed 20.705999999999843s before and after; running false, screen level, visible. Resumed elapsed 20.75599999999984s, running true, screen map.
- Hidden phase failed `page.waitForFunction: Timeout 5000ms exceeded.` Final captured state visible map; failure capture occurred after cleanup, so exact pre-cleanup failing predicate is not known. Original runner created another Playwright page and brought it to front, then waited for document.hidden. No positive hidden evidence exists; do not infer renderer defect or say hidden never occurred from post-cleanup state alone.
- Manifest fingerprint independently recomputed and matches archived application b9d9ca7: `8ad1035738fd524379c6d3ca94f7e082ca9b92292f9eab8ab5b9f502a2e4695a`. Original final provenance remains verified:false, diagnostic FAIL; not relabeled. Prior protocol 1 evidence, 16/16 report, original five attestations and pending visual delta remain unchanged.

## Native transition contract

Chromium uses the dedicated browser's page CDP session: discover target/context and native window ID, save initial window state, request Browser.setWindowBounds minimized and verify Browser.getWindowBounds. Restore normal, restore original maximized/fullscreen state if applicable, activate original target; confirm original viewport after return. Never touch another browser or an unrelated window. If minimize only fails to establish actual visibility, no hidden event was observed, and native cleanup restored the visible running map, try a second real method: Target.createTarget about:blank in the same isolated context, verify identical native window ID, activate alternate tab, then close it and reactivate original. Discovery/cleanup errors or actual renderer failures are not retried. Non-Chromium uses a genuine alternate page; no unverified result is accepted. No override of document.hidden or visibilityState, dispatchEvent, lifecycle freezing, or simulated visibility.

Read-only page listener records trusted visibilitychange events and actual document.hidden/visibilityState, engine running/elapsed/screen; host-clock polling, bounded operations, before/during/after journal; require visible-running initial state, one trusted hidden transition, exact elapsed unchanged while hidden for full duration, no intermediate visible event, trusted restoration and resumed elapsed advancement. Failure stage distinguishes VISIBILITY_SETUP, RENDERER_PAUSE, HIDDEN_HOLD, PROCESS_SAMPLING, VISIBILITY_RESTORE, RENDERER_RESUME, CLEANUP and EVIDENCE_VALIDATION. Native commands, responses, errors, observations and cleanup retained. Setup-only alternate attempts remain explicitly failed in journal, never reclassified as passes. An unsupported native transition blocks the cohort, not waived. Six required full pause records including three real hidden windows of 30s; diagnostic 2s remains diagnostic only. Candidate comparisons require same successful hidden method as baseline; protocol 3 avoids pooling old visibility workloads. All other eight cohorts, sample counts, AC/Low Power Mode rules, budgets, original certification and manual evidence unchanged.

## Available validation and known limits

Seven Node 22.16 isolated orchestration tests actually executed (exact blobs b9e0cecddbed829a5e3d0c555902abbba579b36e and f78a6e847970b665d68fb68def74b77ae0bfa276): full trusted event sequence; missing/untrusted hidden; renderer pause failure; elapsed or visibility interruption; restore/resume failure; cleanup failure; fallback allowed only after clean setup failure. Test fakes are not measurements. Runner body parsed with module-wrapper adaptation. Separate headed Chromium 144.0.7559.96 on Linux Xvfb/Openbox, via Python Playwright, blank probe: native CDP minimization and same-window Target.createTarget/activate both failed to produce document.hidden; restoration succeeded. Repeating after disabling focus emulation on a separate CDP session also failed. Installed Playwright source enables focus emulation on its main-frame session; possible contributor, not proven on target. The production adapter does not override focus/visibility, does not assume either method works, and will report setup blocked if both fail. Initial data: navigation probe was blocked by environment policy; replacement local blank document probe used no external URL. No real application or macOS measurement claimed. Further native-browser investigation may be needed if target diagnostic still fails; do not start full baseline without passing diagnostic.

## Owner verification after merge

```sh
git switch main
git pull --ff-only origin main
npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --diagnostic=native-desktop
open test-results/l3/diagnostic-report.json
```

Expected DIAGNOSTIC_ONLY / DIAGNOSTIC_ONLY_NOT_CERTIFIED with diagnosticStatus PASS, verified final build provenance and full visibility evidence. On failure retain unique run JSON, inspect visibilityAttempts (including failed method and cleanup). Only after PASS execute the full eight-cohort AC-powered protocol 3 with actual refresh rate and owner confirmation. No public release authorization.
