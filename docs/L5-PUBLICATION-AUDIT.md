# L5 — Publication, licensing, security and repository hygiene audit

Baseline 20c997671b7ca39a24d73b0cd8983999e8c60b2a, after merged L4. Earlier review observed private repository, no root license, Pages disabled, main unprotected. No public distribution or original-work license approval inferred.

| Gate | Disposition |
|---|---|
| Original Arena rights | HOLD: owner license approval and art/reference/screenshot/research/historical rights review |
| Upstream content | Exact MIT notice retained (blob 6bf28679d8ee1679bcbc47ef218443b618c9afd5); checkout pinned to recorded source 3eb9c1983df520e214ed17fd492965466ed05623, current canonical repo name |
| Production dependencies | 8 locked entries, MIT or BSD-3-Clause metadata; installed root/nested notice verification requested, generated notices/privacy in build |
| All dependencies | 100 lock entries; all registry.npmjs.org and integrity-bearing at inspection; MIT 57, BSD-3-Clause 6, Apache-2.0 24, MPL-2.0 12, ISC 1 |
| SBOM/advisories | Actual production CycloneDX SBOM and full/production npm audit requested |
| Secret scan | Broad connector scan hit tool-call limit; no complete result. Gitleaks v8.24.3 pinned CLI scans full fetched history and tracked tree, aggregate only, requested |
| Privacy | Five selected archived evidence reports checked for home paths, email and private-key marker (zero matches within subset); full history heuristic inventory requested; binary metadata, PRs, issues and artifacts separately reviewed by owner |
| Security | Static application, no application account/backend/analytics identified; local storage untrusted, debug state local, unsafeHTML receives bundled tutor SVG only. Focused Chromium literal-input/no external request/no server write smoke requested. Not comprehensive penetration test |
| Public docs | License-policy, privacy, security, contribution guidance, README and hygiene rules implemented |
| CI | Read-only token permission, no persisted checkout credentials, pinned upstream. Separate branch-scoped audit job (no deployment). Actions versions/digests require further review |
| Settings | HOLD: main protection, private vulnerability reporting, visibility, Pages and final tag remain unchanged |
| L3/L4 | Physical performance deferred NOT ACCEPTED; manual accessibility and final L4/merged-tree acceptance require evidence |

## Production inventory
- @lit-labs/ssr-dom-shim@1.6.0 — BSD-3-Clause
- @lit/reactive-element@2.1.2 — BSD-3-Clause
- @types/trusted-types@2.0.7 — MIT
- lit@3.3.3 — BSD-3-Clause
- lit-element@4.2.2 — BSD-3-Clause
- lit-html@3.3.3 — BSD-3-Clause
- three@0.187.0 — MIT
- zod@4.6.7 — MIT

Build collects actual root and nested license/notice texts from installed production packages, checks identity/version/license against lock, preserves upstream notice, emits dist/third-party-notices.txt and privacy.txt. Conservative inclusion of nested notices does not imply all dependencies are shipped; actual package/license texts and any additional bundled source obligations must be reviewed before approval. Developer-only packages inventoried, not asserted as distributed. No root license grant.

## Publication and rollback handoff

Do not make private history public until secret findings and rights/privacy review are resolved; rotate any discovered credentials before separately approved history remediation. GitHub Free Pages requires public source repository; confirm owner release decision and plan. Configure main protection and private vulnerability reporting if available. Require final full integrated release matrix and build/manifest budgets after L5. Build and retain immutable reviewed artifact, checksum, SBOM/notices and source revision. Publish only after explicit approval; validate HTTPS, relative paths, anonymity and core journeys. Roll back to prior verified artifact/ref, not rewritten main; first launch may have no prior deployed artifact (disable deployment if needed).

Audit execution pending. No deployment, paid service, visibility change, license grant or certificate.


## Audit attempt 1 and license remediation

Actual [publication run 49886347641](https://github.com/ankit-parekh-io/fde-nexus-arena/actions/runs/49886347641), job 153735225953: full and production npm audits reported 0 vulnerabilities; production SBOM step succeeded; 44 reachable commits / 4 fetched refs / 339 text and 7 binary blobs inventoried, no home-path, credential, private-key, device-field or private-filename flags; Gitleaks 8.24.3 reported 0 history and 0 tracked-tree findings (exit 0 each). Build failed because the installed @lit-labs/ssr-dom-shim@1.6.0 has no root LICENSE file. Browser smoke also failed; no pass inferred. Original audit artifact 17040597749 preserved by CI.

Verified the exact upstream Lit BSD-3-Clause root license at lit@3.3.3, blob be7a97b60d79f596f8394b52148f9bbb5da50323. Inspected source package manifests for all five locked Lit packages at that tag (name, version, license, recorded blob), including the separately verified @lit-labs/ssr-dom-shim@1.6.0 tag. The [provenance manifest](../THIRD-PARTY-NOTICES/lit-upstream-provenance.json) binds this exception to exact locked name/version/integrity, checks the upstream license Git blob hash and uses it only when the installed package lacks a root license. All other packages remain fail-closed, all actual installed nested notices still collected. No fabricated notice or relaxed generic license check. Three new regression assertions groups include modified-text and wrong-version/integrity cases. Re-execute audit on corrected revision; prior failures preserved.
