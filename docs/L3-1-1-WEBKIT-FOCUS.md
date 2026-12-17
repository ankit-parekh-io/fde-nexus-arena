# L3.1.1 — WebKit focus compatibility remediation

Baseline `2db897c2c4403e8385765695349c722ac7ffb928`, owner run [4a57f79d-c0fd-454f-ac38-e84c55e61cc1](evidence/l3/4a57f79d-c0fd-454f-ac38-e84c55e61cc1.json). Manifest SHA-256 independently recalculated to `23fa4635669a00124008ee89a300e44275dd037f5a490dc64ebca93a8ee1e995`. Original fence-extracted JSON SHA-256 `fbd30d31e5aa04b2d880ac56bb668700e94430d4918a91bf848d1326bee433e2`; archive redacts only the personal local worktree prefix in the error stack, SHA-256 `dad3f75c08b9a4b6b41f5d48ab56450639b424ef151cbe841b0359ac580329d9`. Failed historical evidence, not candidate certification.

## Baseline
15/16 PASS, NOT_CERTIFIED. WebKit dark-intro focus indicator assertion failed after containment/order checks. No missing scenarios, setup errors or gate issues. Chromium/Firefox completed 14 modal-state records, 560 cycles, 2,240 key presses, zero recorded escapes; 22 completed axe scans zero violations, 28 direct contrast checks passed. WebKit partial records not retained. The assertion combined :focus-visible and computed outline style/width; exact failing predicate/control unknown. UA heuristic mismatch is a hypothesis, not a reproduced root cause. Merged-main CI 49198810042 passed. Owner M01–M05 attestations remain unchanged and scoped to their original revision.

## Fix and regression
- Modal-scoped :focus ring retains three-pixel solid theme outline irrespective of :focus-visible. Inset scroll-region rings reduce clipping; pointer focus inside modal also shows ring intentionally. Outside modal existing styles retained. No focus ordering/event/restoration/progression changes.
- Actual active :focus, containment, expected order/count, nonzero-size visible element, effective opacity 1, solid outline >=3 px, contrast >=3:1 against adjacent opaque surface required. Unknown colors fail. UA heuristic recorded rather than treated as actual visible-ring proxy. Diagnostics identify state, direction, cycle, step, control, geometry, computed styles, contrast and heuristic; per-state minimum contrast and heuristic-false count retained. Computed styles are not pixel-level proof.
- Retain all 16 scenario IDs, 33 scans, 840 cycles, axe tags, provenance and verdict gate. Completion heading, both star glyphs and XP paragraph checked against actual computed opaque gradient endpoints; hollow map glyph directly checked in both themes.

## Baseline incomplete contrast disposition

| Target | Node instances | Disposition |
|---|---:|---|
| Close glyph | 12 | Actual prior ratios 11.86 light / 11.52 dark; direct check retained; visual focus recheck pending |
| Map stars/hollow stars | 8 | Prior ratios 6.88 light / 9.80 dark and equivalent accessible count; hollow glyph check added |
| Completion stars/hollow stars | 4 | Prior dark endpoints 7.74 / 5.56; both glyph targets checked |
| Completion heading | 2 | Cleared-text token, direct gradient endpoint checks added |
| Completion XP paragraph | 2 | Inherited ink token, direct endpoint checks added |

16 incomplete rule instances / 28 node instances across completed scans. Not confirmed violations. Twelve source color calculations across both themes pass 4.5:1. Owner M05 PASS preserved; fresh axe incompletes and rendered focus still require review; do not automatically dismiss them.

## Isolated validation
Three native Node 22.16 tests passed on exact new helper/test bytes (Git blobs e73edb921c6dc1672a4d54f71baa0f49817a48cb and dc148580d2f9d058fff4f7cc4f25fb53d334bec6). Reject missing/weak/low-contrast rings, lost focus and wrong order even when UA heuristic is true; accept qualifying actual ring with either heuristic state. Runner body syntax checked with module-wrapper adaptation. Full build, actual WebKit reproduction and browser matrix NOT RUN in implementation environment. No candidate certification claimed.

## Owner rerun
Clean candidate, existing pinned tooling, Node 24.15.0:
```sh
npx --yes --package=node@24.15.0 -- node --test scripts/release-regression-model.test.mjs scripts/release-provenance.test.mjs scripts/release-ui-checks.test.mjs scripts/release-focus.test.mjs scripts/release-focus-indicator.test.mjs
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs --browser=webkit --case=accessibility
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs
```
Filtered runs cannot certify matrix. Require 16/16, 33 scans, 840 cycles, zero escapes, qualifying ring on every traversal, zero detected axe violations, verified fresh provenance. Review candidate incompletes and visually recheck WebKit dark intro/scroll-region focus (M01/M05 delta); retain original five manual attestations, not a claim of rerun. L3.1 open until evidence; L3.2 measured baseline pending.


## L3.1.2 — Actual browser confirmation

[Full successful owner report](evidence/l3/db45bdee-8512-4063-b70b-afa18c0b69c8.json) on `b9d9ca7836fac9ba4426ed1a3f39408fdf05806f` passes 16/16 and all expanded keyboard/contrast checks. WebKit completed 280 cycles and 1,120 presses, including 1,000 heuristic-false events with qualifying actual rings. L3-D01 resolved in automated scope. [Detailed evidence and dispositions](L3-1-2-ACCESSIBILITY-EVIDENCE.md); pixel-level focus visibility and M01/M05 delta remain pending. Implementation-time NOT RUN statements above remain historical.
