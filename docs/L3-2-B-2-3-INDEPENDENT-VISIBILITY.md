# L3.2-B.2.3 — Independent native visibility investigation

Status: genuine standalone Chromium blank-page visibility demonstrated on Linux; macOS/pinned-browser and application validation pending. Full benchmark integration remains BLOCKED, not waived. This is deliberately an independent mechanism proof, not an application performance baseline.

## Historical owner evidence

[Exact protocol 3 diagnostic](evidence/l3/be9d57d5-df89-4861-8d89-c1d95a4395a2.json), run be9d57d5-df89-4861-8d89-c1d95a4395a2, commit d36d03182140e8b6ad3430fc71e9ebf6085b5a63, tree 9d80de70da21ed81d7b00d7bf0872636c54aceb0, 2026-12-14T12:49:12.792Z–12:50:00.943Z. Original uploaded Markdown 106303 bytes SHA-256 ed48e82c4a49b739b6b4f18fdfbf55e3408ddacbe91101c78a9b0b4a1bd4c9e3; normalized fence-stripped JSON with terminal newline 106295 bytes SHA-256 c70694ab5c63bc74c2eddb858aa6da504935df836d4a874727752764ee010085, Git blob 6cd3648dff1f211b7eaaa35e1a4ef95c2b8218c8. Original raw samples, FAIL, verified:false final provenance unchanged. 24/24 journaled actions, no navigation corrections, cold map 301.071ms, warm 372.405ms, exact 179-byte save, idle 599 samples/59.8778 FPS proxy/p95 17.7ms, interaction 596 samples/59.5827 FPS proxy/p95 17.6ms, 12 click latencies, peak sampled RSS 730096 KiB. Lesson pause held elapsed 20.50609999999988s exactly, resumed 20.52289999999988s. Both native commands succeeded but 53+48 observations had hidden:false, visibilityState visible, no events; both VISIBILITY_SETUP timeouts, zero cleanup errors. Battery-powered short diagnostic; no formal acceptance.

## Controlled experiment

Prior Playwright-headed Linux probes and macOS owner run: native minimized/same-window activation did not establish hidden state. Standalone direct CDP, same available Linux Chromium 144.0.7559.96 under Xvfb/Openbox, without Playwright page initialization: independent preliminary Python websocket probe observed genuine trusted hide/restore on both methods. Node implementation initially passed tab switching and observed hidden state during minimization, but failed to restore because window manager returned the previous maximized state directly instead of intermediate normal; corrected to verify original state or normal followed by original. Final exact Node 22.16.0 source run 0e77f2f3-ee6f-4773-9f63-5cdaea8d4ba0 PASS:

| Method | Host hold ms | Trusted browser event interval ms | Cleanup |
|---|---:|---:|---|
| Same-window tab switch | 2004.533071 | 2042.7 | PASS |
| Native minimize/restore | 2002.076491 | 2009.2 | PASS |

Browser root exited code 0, temporary profile removed, zero report errors. Linux probe report 11296 bytes SHA-256 50e5bad5d5e3346e1ea7e74e449a15d60965c41457ea0416460a225255632ca1; raw report supplied to owner separately. Exact executed probe Git blob d724f789c4b7466f31849910f9332adc7e6f4204; three isolated Node tests passed, test blob 615f0a8a1471ba1645ff2f7fbc8520c9781d1df6. Tests reject non-loopback paths, invalid ports, missing/untrusted/extra events, short intervals and inconsistent state. Root-only Linux sandbox-disable flag used only in disposable container; never on MacBook. No assertion that focus emulation alone causes failure: multiple launch/init differences exist and Chromium/macOS differs. Blank page does not prove renderer pause/resume.

## Owner test

After merging, in clean main with existing Playwright-distributed headed Chromium installed:
```sh
npx --yes --package=node@24.15.0 -- node scripts/native-visibility-probe.mjs
open test-results/l3/native-visibility/report.json
```
Only imports Playwright to resolve executablePath; no Playwright connection, context, or page initialization. Dedicated random temporary profile, ephemeral loopback debugging endpoint discovered from owned profile, direct Node WebSocket CDP, bounded messages, exact same-window target verification, real native state, trusted uninterrupted event sequence and two-second hold, restore/cleanup. Unique JSON and diagnostic latest path do not overwrite benchmark reports. Explicit alternative executable is diagnostic-only. Both probes must pass for overall diagnostic PASS. No existing benchmark changes, no application state injection or visibility overrides. Next gate: target MacBook standalone PASS, then native application adapter on verified application artifact with actual renderer state, progression, process and viewport provenance; compare matched methods, retain full three 30s hidden windows, all eight cohorts and unchanged budgets. Do not promote blank-page evidence to full acceptance or blend native and Playwright process memory. Original 16/16, manual attestations and pending visual review unchanged. No full device rerun until application-native path is established.


## L3.2-B.2.5 update

MacBook standalone native visibility PASS archived; see [protocol 4 application integration](L3-2-B-2-5-NATIVE-APPLICATION.md). Full benchmark now requires independent Chromium application hidden evidence; target diagnostic pending. No old protocol pooling.
