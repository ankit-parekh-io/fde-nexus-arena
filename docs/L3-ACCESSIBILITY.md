# L3.1 — Accessibility and keyboard navigation

Baseline: merged L3.0 `5849306020a99bf5fad9dd0b40b7e95cc99b9b0c`; historical L2 certified application `b3d3457`, [archived PASS report](evidence/l2/96517d27-7f77-4b74-b520-a5977b4f1199.json). Scope: L2-D04, previous axe incomplete findings, and keyboard/accessibility hardening under [L3 acceptance gates](L3-PERFORMANCE-BASELINE.md). No curriculum, XP, rank, storage-schema, renderer, or release verdict changes.

## Implementation and verification matrix

| Workstream | Candidate implementation | Validation status |
|---|---|---|
| A Modal containment | Explicit forward/reverse traversal inside lesson dialog; filter hidden/inert/disabled controls; redirect external focus; dialog fallback if no controls | Pure ordering tests PASS; real browser pending |
| B Keyboard navigation | Natural DOM order across close, conversation scroll region, tables, enabled answers and actions; question anchor; Enter/Space and existing numeric shortcuts retained; native scroll Space does not advance lesson | Browser regression authored; pending |
| C Focus visibility/restoration | Focus only on meaningful stage transitions or lost/disabled focus; visible outline; restore canonical level row (existing L1 guarantee) or zone heading; map heading entry focus | Browser regression authored; pending |
| D Semantics | Named polite conversation logs with keyboard scroll; question description linked to answer group; correct-answer text; earned-star count in completion status; named table region | Source reviewed; screen reader pending |
| E Contrast | Explicit modal close colors; filled vs hollow stars plus equivalent count, accessible light/dark star colors; focus ring, error text, chat text and completion heading | Source color calculations PASS; actual computed/browser and visual review pending |
| F Motion/reflow | OS changes and in-app setting synchronize DOM and existing map motion API; disable decorative DOM animation and transitions under reduction; narrow layout and focusable scroll regions | Browser media and half-CSS-viewport proxy authored; actual browser zoom/native motion review pending |
| G Regression | Retain all 16 scenario IDs and existing six axe scan states per engine; extend accessibility scenario with seven modal states, 20 complete forward and reverse cycles each, keyboard onboarding, Enter/Space/Escape, focus restoration, computed contrast and motion/reflow evidence | Full matrix NOT RUN for candidate |

The additional accessibility scan states are question, wrong answer, correct answer, completion, and post-clear light map. Existing axe rule tags and failure gates unchanged. Each traversal checks actual shadow-root active element, expected position, stable candidate count and focus-visible outline; failing assertions fail the existing accessibility scenario. No fixtures pre-clear levels. First two lessons are reached through real UI, including the first scrollable table. The accessibility case records `manualScreenReader:PENDING` and `actualBrowserZoom200:PENDING`; automated PASS alone does not close L3.1.

### Previous nine incomplete instances

Three engines each had the same three incomplete items in the archived report. These are not confirmed violations.

| Item | Count in baseline | Candidate disposition |
|---|---:|---|
| Light lesson close glyph | 3 | Explicit opaque surface and foreground retained; previous direct ratio 11.86:1; candidate direct check + keyboard outline test + manual visual review |
| Dark lesson close glyph | 3 | Explicit opaque surface and foreground retained; previous direct ratio 11.52:1; candidate direct check + keyboard outline test + manual visual review |
| Dark map stars | 3 | Filled and hollow glyphs distinguish earned/unearned without color alone; both use same accessible color; button accessible name conveys exact count. Candidate computes map star contrast in both themes and verifies completion count and gradient endpoint contrast. Manual visual review still pending. |

Source contrast calculated using committed L2.3 contrastRatio on 17 pairs: eight token pairs per theme and chat text on its opaque blue surface. Minimum 5.55546:1. This does not measure rendered pixels, focus-ring visibility on every adjacent surface, or assistive technology behavior.

## Isolated implementation evidence

- Three new native Node tests executed with Node 22.16.0 and `--experimental-strip-types` in an isolated directory; 3/3 PASS. Exact helper Git blob `36b065fedaab8abc8c9a889b0fb987208db6f1cb`, test blob `e38f1e2cce53c7b89641df7d4721c8e685ba7c2d` match the tested bytes. Helper also passed isolated strict TypeScript compilation. Tests cover 20 complete cycles in both directions for five candidate counts, checkpoint anchors, removed and invalid candidates. Not DOM/browser evidence.
- Updated release runner body parsed in isolated JavaScript after import/module-wrapper adaptation. No full project typecheck/build or browser execution in the implementation environment; existing dependencies and browsers are unavailable here and Node is below project minimum.
- Source contrast calculations above are not axe output. Screen reader, actual zoom, visual focus review and native reduced-motion observation are NOT RUN.
- All previous certification guarantees remain mandatory. Do not reuse the archived PASS for this candidate.

## Owner acceptance procedure

From a clean checkout of the candidate or merged main, using installed pinned Playwright 1.58.2 and axe-core 4.10.3 (Node 24.15.0 workaround documented in [release regression](RELEASE-REGRESSION.md)):

```sh
git status --short
npx --yes --package=node@24.15.0 -- node --test scripts/release-regression-model.test.mjs scripts/release-provenance.test.mjs scripts/release-ui-checks.test.mjs scripts/release-focus.test.mjs
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs --case=accessibility
npx --yes --package=node@24.15.0 -- node scripts/release-regression.mjs
```

Run the full matrix only after focused checks succeed. Filtered diagnostics intentionally cannot yield full PASS. Retain unique run-ID reports. Verify 16/16 on candidate, zero axe violations in all retained and new scans, seven modal state records per engine with 20/20 cycles each direction, zero escapes, control checks, motion and proxy reflow evidence. Record unresolved axe incompletes; do not dismiss automatically.

### Manual checks (required; not yet performed)

Use a dedicated synthetic profile, normal browser with hardware acceleration, clean build and same revision as report. Follow P08 in L3 baseline. Record OS, browser/version, AT/version, theme, viewport, input device, exact step, expected vs observed, pass/fail/blocked, screenshots/trace when useful. Never expose personal saved progress.

| ID | Procedure | Acceptance |
|---|---|---|
| M01 | Keyboard only: welcome name (including blank error), background/target, map, settings, level, first question wrong/correct, completion/replay, next level, close via Escape and close glyph. Repeat in Chromium, Firefox and WebKit/Safari. | Visible focused element, no loss or escape, scrollable transcript/table reachable, no accidental progress, canonical row restored, no keyboard trap outside modal. |
| M02 | VoiceOver on macOS with Safari: navigate headings and named logs, open lesson, read question and options, answer wrong/correct, hear earned stars and XP, close/reopen. Repeat with available screen reader/browser combination; label actual combination. | Dialog name and modal boundary understandable; meaningful question, feedback, progress and star count announced, no critical duplicate/missing announcement; keyboard scroll and close usable. |
| M03 | Actual browser zoom 200% (not device emulation), light/dark, welcome/name/map/lesson/question/completion; resize to narrow and landscape; inspect scroll regions and visible focus. | No clipped essential controls or text, no horizontal page overflow, tables/code locally scroll, task remains completable. Capture screenshots. |
| M04 | Toggle OS reduced motion live with native campus active; toggle in-game setting independently, reload, then restore normal preference. | DOM decorations and transitions stop under either preference; existing map motion API honors effective preference; no unexpected motion, no progression change. |
| M05 | Inspect close glyph and stars in both themes, earned and unearned states, completion and map, focus indicators on all control types including scroll regions. | Glyph distinct, star count not color-only, equivalent accessible count, outline visible and not clipped; manually disposition all previous and new incomplete findings. |

L3.1 is implemented, acceptance pending. L3.2 performance baseline collection still required before optimization. L3.3 persistence and L3.4 integrated acceptance untouched.


## Merged implementation and owner attestation (2026-12-14)

PR #16 merged at `562bb7ebb3f732e22ee4857b148e5f0f4c816ab1`. [Owner manual record](evidence/l3/l3-1-owner-manual-attestation-562bb7e.md) preserves M01–M05 as **5/5 owner-attested PASS**, observations not recorded. Owner also reports 16/16 browser scenarios passed. These are owner-reported results, not independently executed evidence. **OWNER_ATTESTED_PASS / ACCEPTANCE_EVIDENCE_PENDING**: matching full JSON unavailable; expanded accessibility evidence and axe incompletes remain unverified. Retain L2-D04 and glyph/star dispositions pending independent review. CI 49198052645 was in progress at initial review; unit-test/build steps succeeded. See archived record for closure requirements.


## L3.1.1 — WebKit focus compatibility candidate

Correct-revision owner report `4a57f79d-c0fd-454f-ac38-e84c55e61cc1` on `2db897c`: 15/16 NOT_CERTIFIED; WebKit dark-intro focus indicator assertion. See [remediation and evidence](L3-1-1-WEBKIT-FOCUS.md). Earlier 16/16 predates L3.1. Owner attestations unchanged. Modal focus fallback, stricter actual ring checks, diagnostics and completion contrast coverage; fresh browser confirmation pending.


## L3.1.2 — Automated evidence verified (2026-12-14)

[Final accessibility evidence and residual dispositions](L3-1-2-ACCESSIBILITY-EVIDENCE.md) records the full 16/16 PASS on merged PR #18 `b9d9ca7836fac9ba4426ed1a3f39408fdf05806f`: 33 axe scans, 840 traversal cycles, 3,360 key presses, zero escapes/detected violations, 66 contrast measurements. 24 incomplete rule instances / 42 nodes remain documented with computed-color evidence; focused M01/M05 visual recheck explicitly PENDING. The original five owner attestations are unchanged. Earlier pending automated statements above are historical. Automated acceptance passes; full manual closure remains pending the visual delta. No WCAG certificate or release authorization.
