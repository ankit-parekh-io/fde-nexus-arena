# L3.3 — Persistence execution and acceptance candidate

Base affae51360036cdf0ec6af887b8936f2f375d223. Owner directed deferral of the physical L3.2 benchmark; it remains NOT MEASURED / NOT ACCEPTED, not waived as passed. L3.3 may proceed independently. Application source changes require fresh fingerprint, accessibility and integrated acceptance.

- Preserve version-1 schema and keys. Successful corrupt-save backup is communicated. Initial read failure blocks writes for the session to avoid silently overwriting an unreadable save; quota/write failure warns and retries on next change. In-memory play remains available.
- Measure complete application storage operations (including JSON/schema/serialization), in addition to existing raw browser storage samples. Debug-only event carries operation, duration and success, never save data.
- Browser acceptance: 3 engines, 6 cohorts, 300 real UI reloads and 300 UI saves; exact state, XP and size <=32 KiB, p95 <=20 ms for raw and full operations, legacy v1 missing theme, visible denied/quota/corruption warnings and quota recovery.
- 15 isolated JS assertions passed against the session logic (TS annotations adapted, not a full TypeScript/browser build); four Vitest cases added. A branch-scoped, bounded persistence step uses existing GitHub Actions and archives/prints report even on failure. No paid service provisioned; private CI consumes existing Actions allowance.
- Acceptance requires six unique passing results, verified immutable build provenance, original report, sample recomputation and matched baseline comparison. Physical L3.2 remains deferred; Linux CI does not establish target-device latency or performance. Standard 16-scenario integrated release verdict remains NOT_CERTIFIED for persistence-only execution.

Run locally or in branch CI:
```sh
npm ci
npm install --no-save --package-lock=false playwright@1.58.2 axe-core@4.10.3
npx playwright install --with-deps chromium firefox webkit
node scripts/release-regression.mjs --persistence
```
Report: test-results/persistence/report.json. No public launch approval.
