# L5/L6 — Publication boundary and launch runbook

Status: HOLD. Baseline `cfc558f54e04a64be22677db2c94138e4e5b67df`, private repository. No release approval, settings change, deployment or paid resource.

## Findings from repository and upstream inspection
- Root LICENSE absent. README describes original art. Current source pack records learning repository revision 3eb9c1983df520e214ed17fd492965466ed05623; retrieved the exact revision LICENSE via the renamed fde-nexus repository (blob 6bf28679d8ee1679bcbc47ef218443b618c9afd5). Preserve the exact MIT notice including all copyright holders, not merely an MIT badge. Review pillar-guide provenance and all artwork rights; owner must approve license scope for original Arena work.
- Lock metadata previously observed: 100 entries; MIT 57, Apache-2.0 24, MPL-2.0 12, BSD-3-Clause 6, ISC 1; integrity metadata for all. These are declarations, not verified distribution obligations. Inspect actual production bundle and upstream package LICENSE/NOTICE files, retain applicable notices and any source obligations. Create an SBOM and distribution notice bundle from actual locked build.
- Latest main CI 49323700387 passed 29 unit tests, typecheck/build, content check, Chromium smoke; zero npm-reported vulnerabilities on that date. Re-run audit on final candidate. Scan tracked files and all Git history locally for credentials, private evidence and personal/system data. Never print secret values or publish raw machine-specific reports without review. Rotate any discovered credential before publication.
- CI references legacy forward-deployed-engerring-learning path, README references FDE-arena and the old site. Correct after baseline; pin release content revision, separate upstream drift validation from release reproducibility. Do not claim protected branch or Pages is configured.
- No root license, standalone security/contributing guidance, deployment workflow, verified rollback, public site or release evidence on inspected tree. Release metadata not verified. Debug parameter exposes mutable app state: document/remove production debug surface after benchmark, without breaking test-only instrumentation. Storage failure currently silent: resolve in L3.3.

## Mandatory gate sequence
| Gate | Required evidence |
| --- | --- |
| L3.1 | M01/M05 visual delta in both themes and browser engines; disposition 42 incomplete nodes, preserve original owner attestations. |
| L3.2 | Physical AC-powered protocol-4 full eight cohorts, absolute budgets, native hidden windows, soak, environment and provenance review. Diagnostic is not acceptance. |
| L3.3 | Six cohort persistence report, actual application load/write latency, matched comparison, compatibility and recovery, user-visible storage failure review. |
| L3.4 | Final 16/16 release matrix against final candidate, all applicable tests, verified build fingerprint and size budgets, no high/critical blockers. |
| L4 | Corrected curriculum independently accepted; all checks and source links valid. If application changes after L3.4, repeat affected performance/accessibility and final certification. |
| L5 | Explicit license approval, notices and rights, history scan, dependency/security review, privacy/branding/README, main protection, deployment and rollback reviewed. |
| L6 | Release candidate tag/immutable artifact, owner release authorization, public visibility and deployment, HTTPS smoke on deployed bytes, asset/subdirectory checks, rollback drill. |

Proposed deployment: GitHub Pages static artifact, existing Vite relative base. Use manual release workflow only after gate evidence, no auto-publication. Build with locked dependencies, verify checksum, retain previous successful artifact/ref, deploy reviewed artifact, validate live paths and all critical journeys. Roll back by redeploying last accepted artifact; do not rewrite main. Do not create a release tag or change visibility on this candidate.

## Owner physical evidence
Use docs/L3-2-B-3-BASELINE-READINESS.md from current clean main, not this candidate, for physical baseline. Connect charger, close unrelated applications, Low Power Mode off, actual refresh confirmed. Use 60 only if true:
```sh
git switch main
git pull --ff-only origin main
git status --short
pmset -g batt
pmset -g live | grep -i lowpowermode
caffeinate -i npx --yes --package=node@24.15.0 -- node scripts/performance-benchmark.mjs --conditions-confirmed --refresh-hz=60
```
Retain the original run-ID JSON and latest report, including failures. For accessibility see docs/L3-ACCESSIBILITY.md M01/M05 and L3-1-2-ACCESSIBILITY-EVIDENCE.md; record actual browser, theme, control, focus visibility, clipping, result and screenshot where applicable. No cloud substitute for native target evidence.
