# L3.4 — Integrated release acceptance

Baseline main 6d27f69f38ca4ff4020c94aeb2af843dcc9244dc, tree a5857575704786740d9389029ef146de3c4115bc. PR #30 merged. Owner deferred physical L3.2 execution; **not measured, not accepted**. No public release authorization.

## L3.3 verified evidence

[CI run 49881913705](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49881913705), job 153719515084, artifact 17039443366. Report [b9de0148-6625-4a18-935e-6a4bee9a0813](evidence/l3/b9de0148-6625-4a18-935e-6a4bee9a0813.json) reconstructed from the printed JSON in successful job logs by removing log timestamp prefixes, with a terminal newline; not claimed as byte-identical artifact extraction. Original artifact retained by GitHub (7 days). Actual measured commit fe9648875ed070c47f63abe94379d1164c33bf70 (PR merge ref), verified final tree matches merged main exactly. Fingerprint bd6216c73ae77a683f9e07eec084fe89c8b35358ec1c4d22541e2821d7d73fb0. All 35 unit tests, typecheck/build and smoke passed. Six unique persistence scenarios PASS, no setup errors, 300 reloads and 300 UI saves; 50 raw and 50 app samples per read/write/cohort. Independent nearest-rank p95 recomputation:

| Cohort | Bytes | Raw read ms | Raw write ms | App read ms | App write ms |
|---|---:|---:|---:|---:|---:|
| chromium:journey | 1106 | 0.10 | 0.20 | 3.20 | 0.80 |
| chromium:storage | 177 | 0.10 | 0.30 | 2.00 | 0.50 |
| firefox:journey | 1106 | 3.00 | 0.00 | 5.00 | 1.00 |
| firefox:storage | 177 | 4.00 | 1.00 | 6.00 | 1.00 |
| webkit:journey | 1106 | 0.00 | 0.00 | 4.00 | 1.00 |
| webkit:storage | 177 | 0.00 | 1.00 | 1.00 | 1.00 |

All absolute P09 limits pass on Linux x64 Node v22.23.5; all storage cohorts confirm corrupt backup, denied/quota behavior, recovery and legacy v1. Matched baseline comparison and physical MacBook latency are unmeasured. Do not infer >10% non-regression or native hardware performance. Historical evidence retained. L3.3 cloud functional/absolute acceptance PASS; comparative gate deferred pending measured baseline.

Reported raw build 1134203 bytes; JS 1131904 bytes, both inside established limits. Fresh final matrix must confirm. Prior filtered overall verdict NOT_CERTIFIED is correct.

## Integrated execution

Existing CI gains one bounded PR-branch-only step for all release-model and performance-contract tests, the full 16 browser scenarios and a strict report/budget verifier. No new workflow, dependencies, renderer, production code or paid service. Actual report and CI results pending. Software-rendered/headless Linux graphics are functional evidence, not physical performance. No manual accessibility claim.

- Exact current checked-out commit/tree/lock and final fingerprints, 16 unique PASS, zero setup errors, all 37 levels/66 checks/1,585 XP per browser without seeded progress, raw total <=1,239,605 and JS <=1,237,166.
- Preserve accessibility scan/incomplete findings for independent review; focused M01/M05 physical visual disposition still pending.
- Review native and fallback behavior, persistence and accessibility results, final artifact provenance, and high/critical defects; do not mark full L3.4 closed if evidence incomplete.
- Production HOLD until publication audit and explicit release authorization. L4 final review remains required; subsequent app/content changes require new certification.

Run manually on a clean committed candidate: `npm run test:release:model`, `npm run test:performance`, `node --test scripts/integrated-acceptance.test.mjs`, `node scripts/release-regression.mjs` (pinned Playwright 1.58.2 / axe-core 4.10.3 and all browsers installed), then `node scripts/integrated-acceptance.mjs`. A passing cloud verifier explicitly leaves physical and manual gates open.
