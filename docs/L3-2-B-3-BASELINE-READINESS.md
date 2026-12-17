# L3.2-B.3 — AC-powered baseline readiness

Status: **READY FOR OWNER EXECUTION / FULL BASELINE NOT YET MEASURED**.

## L3.2-B.2.6 closure

[Owner diagnostic](evidence/l3/ce8ef7c6-8498-40ad-b759-3e8f274db4ed.json), protocol 4, completed 2026-12-14T13:26:57.473Z, measured revision 0a3169d3036f05c79bcccad724ce03fe9ec7dce8, tree c9896f57e166519c6fae9b232f1c6c57ed5928ec. Exact uploaded JSON retained with original values and samples, including DIAGNOSTIC_ONLY / DIAGNOSTIC_ONLY_NOT_CERTIFIED. Final commit/tree/fingerprint verified in report. Certified application fingerprint 8ad1035738fd524379c6d3ca94f7e082ca9b92292f9eab8ab5b9f502a2e4695a. No release certification is inferred from this diagnostic.

- One native-desktop preflight PASS; 10 preflight suites PASS; zero report errors. 24 Playwright journal entries and 16 independent UI actions. Save 179 bytes, exact warm reload. Native and Playwright save hashes match.
- Cold map 424.70925ms, warm 369.747292ms. Idle 599 intervals, 59.982776 FPS proxy, p95 17.7ms. Interaction 590 intervals, 58.987023 FPS proxy, p95 17.7ms; one interval >50ms.
- Independent Chromium WebGPU, 1440x900, DPR 2, same-window tab-switch. Host hold 2010.152875ms, two trusted events separated by 2125.3ms; engine elapsed 0.5500000000000002s unchanged while hidden; restored and advancing 0.5667s. Root process exit 0, profile removed, no errors.
- Separate sampled peaks: Playwright 676800 KiB, independent Chromium 994640 KiB; these are short-run observations, not full budgets or comparable combined memory.
- Battery-powered, refresh rate unconfirmed; no full cohorts measured, no soak or full comparative acceptance. Swap remained heavily used. Manual memory-pressure review and accessibility visual recheck remain pending. Historical 16/16 certification preserved.

## Owner execution

Use the clean merged main, on the physical MacBook Neo (8 GiB). Do not run a cloud substitute. Close unnecessary applications, connect AC, turn off Low Power Mode and confirm actual display refresh rate. No application, dependency, workflow or benchmark protocol changes in this evidence-only update.

```sh
git switch main
git pull --ff-only origin main
git status --short
pmset -g batt
pmset -g live | grep -i lowpowermode
```

Only proceed if clean, AC observed, and Low Power Mode off. Use 60 below only if actual refresh is 60 Hz.

```sh
caffeinate -i npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --conditions-confirmed --refresh-hz=60
open test-results/l3/report.json
```

Do not use diagnostic mode for the full baseline. Keep the original per-run JSON and latest report; upload full JSON for independent review. Do not modify reports. A successful capture is COMPLETE / BASELINE_CAPTURED_REVIEW_PENDING, not public release approval.

## Acceptance review after measurement

Require protocol 4, exact committed source/build/final provenance, all eight unique cohorts MEASURED, all eight workload preflights PASS, no errors, verified AC/Low Power Mode off and recorded actual refresh, original startup/frame/soak counts, three independent native hidden windows of 30 seconds, exact save, clean browser process, separate RSS evidence and recomputed budgets. Review all absolute budget results, native hidden budget, sampled process growth, environment/memory pressure and original accessibility certification. If the full baseline meets budgets, avoid gratuitous renderer optimization; otherwise correct independently demonstrated issues, then compare matched candidate with fresh certification. No full baseline or optimization acceptance can be closed before the physical run and report review.

Next: L3.3 persistence, L3.4 integrated acceptance, L4 learning review, L5 publication audit, L6 launch; no new gameplay scope.
