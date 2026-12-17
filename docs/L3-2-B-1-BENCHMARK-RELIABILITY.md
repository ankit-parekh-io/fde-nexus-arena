# L3.2-B.1 — Benchmark reliability remediation

Status: implementation candidate; actual macOS diagnostic and complete AC-powered rerun pending. No application changes or performance acceptance.

## Preserved original evidence

Owner run `25262279-b87b-46c3-8ef6-319cbefef994`, protocol 1, commit `d85ade85d388623d14d3237469992ad84be01049`, tree `05d456b5e15c03b828461b11231db132cdc884dd`, 2026-12-14T11:48:06.386Z–12:15:51.062Z. Uploaded original JSON text 1,500,418 bytes, SHA-256 `4388f292fd05de5d56805b7fc1ee06d85d4a1dd57a4ebb6287e69807de910848`. Original local unique run-ID JSON `test-results/l3/25262279-b87b-46c3-8ef6-319cbefef994.json` and uploaded source retained; no raw sample edits or deletion. The original raw report is not copied into Git; this is its diagnostic index. Build fingerprint independently recalculated `8ad1035738fd524379c6d3ca94f7e082ca9b92292f9eab8ab5b9f502a2e4695a`, matches archived certification. Existing 16/16 and owner manual record unchanged. All 40 cold and 40 warm runs recorded; seven cohorts MEASURED, native desktop INCOMPLETE after 3 idle windows, before first completed interaction, pause/resume or soak. Process errors zero. Original verdict INCOMPLETE / NOT_ACCEPTED; battery start/end, Low Power Mode off, system swap used 5928.06M to 6732.50M; no recorded thermal warning, not proof of absence of memory pressure or app leak.

| Cohort | Cold median ms | Warm median ms | Median FPS proxy | Peak sampled RSS KiB |
|---|---:|---:|---:|---:|
| Native desktop | 407.60 | 409.74 | 59.15 idle only | 694960 partial |
| Fallback desktop | 374.18 | 236.91 | 59.98 interaction | 669008 |
| Native 390x844 | 403.70 | 563.03 | 59.98 interaction | 647024 |
| Fallback 390x844 | 395.67 | 248.70 | 59.88 interaction | 645264 |
| Native 844x390 | 345.72 | 804.56 | 59.55 interaction | 673744 |
| Fallback 844x390 | 354.80 | 212.86 | 59.98 interaction | 796608 |
| Native 320x568 | 232.73 | 271.29 | 59.98 interaction | 932752 |
| Fallback 320x568 | 297.90 | 216.56 | 59.98 interaction | 712368 |

Exact failure: locator.click timeout 30000ms waiting for getByRole('button', { name: /^Play level \\d+:/ }). Source confirms the native camera home action changes goal/radius only, not selected zone. The old runner assumed the primary button stayed available. Missing selector is observed; why it disappeared is NOT established. No independent application defect established; no renderer changes.

## Eight corrective workstreams

- B1: select the next unlocked lesson using immutable verified curriculum ID after real first-lesson completion; inspect map, restore Academy via actual navigation if needed (record full pre-correction state), assert single visible unlocked row, exact dialog title and same target after close. Reject hidden map, unexpected modal or changed target; no force-click or blind retry. Same target used for interaction, pause and soak. Original four native camera actions and two lesson clicks retained; fallback two building actions and two lesson clicks retained. Any extra zone restoration is journaled; its time remains in frame/cadence workload, not a measured click-latency sample.
- B2: record phase, named action status, failing action and observed selected zone, screen, dialog title, level IDs/visibility/disabled, available controls, backend and camera; capture failure observation errors without replacing original failure.
- B3: `--diagnostic=native-desktop` (or any one required cohort) runs only its short preflight with fresh profile, not a full run. Separate diagnostic-report.json and immutable unique run ID. DIAGNOSTIC_ONLY_NOT_CERTIFIED; no performance acceptance even when successful. Exit nonzero on failure.
- B4: every selected cohort preflight runs one real cold start, first-lesson completion, warm reload, two 5s interaction cycles in 10s frame window; native desktop also samples 10s idle and verifies 2s lesson and hidden pause/resume. All eight preflights must pass before lengthy full workloads. Preflight raw evidence separate from measured cohorts, no mixing.
- B5: preserve every completed sample; failed frame windows retain partial raw intervals, completed cycles and completed click latencies with invalid marker/error; failed soak-cycle click latencies and elapsed time also retained separately; journal and partial evidence persisted in unique reports. Historical protocol 1 run never overwritten. No partial report promoted to complete.
- B6: full baseline/candidate requires actual AC power, Low Power Mode off, owner confirmation and recorded refresh rate before install/build, at phase boundaries, during soak minutes and final; unknown or failed condition blocks acceptance. Record sampled conditions; no claim of continuous power verification. Diagnostic can run on battery, but cannot certify.
- B7: console phase/repetition and actual failure printed; report retains per-phase/step data. Full matrix unchanged.
- B8: six native isolated reliability contract tests passed on Node 22.16 (exact blobs f24d0a92194d4001e6ab63ce5f16ec78a0b4acc1 and d1ddc953e9aa60dc8f92cf891e1ca0e6b103a830). Runner syntax checked via module-wrapper adaptation; actual browser integration and complete device measurement not executed here.

## Run order

After merging, clean checkout with existing pinned Playwright and Node 24.15.0:

```sh
npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --diagnostic=native-desktop
open test-results/l3/diagnostic-report.json
```

If the diagnostic succeeds, connect AC, turn off Low Power Mode, close heavy apps, verify display refresh rate. Example only if 60 Hz confirmed:

```sh
npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --conditions-confirmed --refresh-hz=60
open test-results/l3/report.json
```

Add --install-browser only if needed. Full runner retains 5 cold, 5 warm, 3x30s frame samples, 3x30s lesson/hidden samples, 20 cycles/10min soak +60s settle, eight cohorts and unchanged budgets. Protocol bumped to 2 because navigation workload and preflight changed: protocol 1 data is historical diagnostic evidence only and cannot be reused/pooled for matched acceptance. Future candidate must match protocol 2 and full baseline, full fresh 16/16 certification, matching device/environment/backend. Outstanding M01/M05 visual delta and actual memory pressure review still pending. No launch authorization.


## L3.2-B.2.1 — Native visibility update

See [native visibility contract and diagnostic evidence](L3-2-B-2-1-NATIVE-VISIBILITY.md). Protocol 3 requires genuine hidden/visible transitions with trusted event evidence and exact renderer pause/resume; native Chromium window minimization and verified same-window alternative are attempted without synthetic visibility. Linux probes did not establish hidden state; target MacBook verification pending. Original protocol 2 diagnostic archived unmodified; do not promote it to acceptance. No budget or duration change.
