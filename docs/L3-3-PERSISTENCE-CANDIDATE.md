# L3.3 — Persistence acceptance candidate (not executed)

Baseline: `cfc558f54e04a64be22677db2c94138e4e5b67df`. No application, renderer, dependency, performance-budget or workflow changes. The existing 16-scenario release matrix is unchanged. This candidate extends the existing runner rather than introducing a second browser harness.

## Run after the L3.2 physical baseline
Use a clean committed candidate on Node 24.15.0, with Playwright 1.58.2 and axe-core 4.10.3 and all three browsers installed (see RELEASE-REGRESSION.md).

```sh
npm ci
npm install --no-save --package-lock=false playwright@1.58.2 axe-core@4.10.3
npx --yes --package=node@24.15.0 -- node ./node_modules/playwright/cli.js install chromium firefox webkit
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs --persistence
```

The six existing journey/storage scenarios execute on Chromium, Firefox and WebKit. Each browser creates a first-level and complete 37-level save using actual UI input, not seeded progress. Each save receives 50 reloads with exact serialized record and XP verification, and 50 real UI theme changes with exact progression/profile preservation and restoration of the original setting. This yields 300 reloads and 300 sampled UI writes across six cohorts if all complete. Existing replay, denied storage, quota and corrupt-backup checks remain. Every sample is retained in the separate `test-results/persistence/` report; ordinary release evidence is not overwritten.

The harness samples successful native Storage.getItem/setItem durations only, using a temporary browser instrumentation wrapper, with exact counts and p95 <=20ms plus 32 KiB save limit. These are raw storage calls, not end-to-end parsing/Zod validation/serialization. Full L3.3 remains REVIEW_PENDING even if the six-scenario persistenceVerdict passes: compare matched baseline timing and size, check version-1 compatibility and recovery behavior, measure total application load/write latency and remediate silent save failures as appropriate. The standard 16-scenario verdict remains NOT_CERTIFIED in this separate mode. Do not use its filtered result as integrated release acceptance.

## Evidence status
- Pure sample-statistics function exercised in an isolated JS environment: 11 assertions passed (count, finite nonnegative values, nearest-rank p95, inclusive threshold, invalid samples). This does not validate browser behavior or the full runner.
- Browser execution, complete latency measurement and matched baseline: NOT RUN.
- Existing L3.1 evidence and L3.2 owner requirement unchanged.
- Do not merge or run as final acceptance until reviewed; application fingerprint should remain unchanged but must be verified from an actual build.
