# Building a 3D Educational Web Game in Plain HTML/JS (no build step, strict CSP, GitHub Pages), as of Dec 2026

Note on method: package versions and release dates were pulled from the npm registry (registry.npmjs.org) on 2026-12-12. File sizes were measured by downloading the files from jsDelivr and gzipping them locally (`gzip -c`, default level). Brotli on the wire would be somewhat smaller. GitHub Pages compresses with gzip.

## 1. Engine choice: Three.js vs Babylon.js vs PlayCanvas vs others

### Takeaway
Three.js (r187, MIT) is the best fit for a no-build, self-hosted ES module site. Its core is about 195 KB gzipped, it ships as plain ES modules, the core build files use relative imports, and it has the largest ecosystem. Babylon.js 9.x (Apache-2.0) is more "batteries-included" (GUI, physics plugin, inspector) but much heavier without a bundler: the UMD build is about 2 MB gzipped. PlayCanvas engine 2.x (MIT) works as an ESM file but is about 750 KB gzipped and is designed around its cloud editor. React-three-fiber and Threlte effectively require a build step. A-Frame works as a single script tag but is about 350 KB gzipped, and its declarative HTML style fits a mission/quiz game less well.

### Cited Findings
- **Three.js versions:** latest npm `three` is 0.187.0 (r187), published 2026-10-30, MIT license — [npm registry](https://registry.npmjs.org/three). GitHub releases list r187 (30 Oct), r186 (24 Sep), r185 (01 Jul) and r184 (16 Apr), so there is roughly one release every 1–3 months — [three.js GitHub releases](https://www.github.com/mrdoob/three.js/releases). The npm package exports `.`, `./addons`, `./webgpu`, `./tsl` and `./examples/jsm/*` — [three@0.187.0 package.json on jsDelivr](https://cdn.jsdelivr.net/npm/three@0.187.0/package.json).
- **Three.js size (measured):**
  - `build/three.module.min.js` is 392 KB raw / 90 KB gzipped.
  - It imports `./three.core.js`, which is 422 KB raw / 106 KB gzipped.
  - Total for the WebGL path is about 814 KB raw / about 195 KB gzipped.
  - `three.webgpu.min.js` is 492 KB raw / 124 KB gzipped, plus core, for about 230 KB gzipped.
  - Source: [jsDelivr three@0.187.0 build](https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js). jsDelivr notes it auto-minified these with Terser.
- **Three.js module layout:** `three.module.js` imports from the relative path `'./three.core.js'`, so the two core files can be vendored side by side with no import map. Addons (`examples/jsm/...`) import from the bare specifier `'three'`, which needs an import map or path rewriting — [three.module.js source](https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js).
- **Three.js renderer direction:** the manual describes WebGPURenderer as the next-generation renderer with node materials and TSL. It says project focus is now on WebGPURenderer, with no larger new features planned for WebGLRenderer. Import it from `'three/webgpu'`. It falls back to a WebGL 2 backend when WebGPU is unavailable — [threejs.org manual: WebGPURenderer](https://threejs.org/manual/en/webgpurenderer).
- **WebGPU performance caveat:** a forum thread reported a performance and shadow-quality regression in r182 WebGPU versus WebGL r170. It states the fixes landed for r183 — [three.js forum](https://discourse.threejs.org/t/webgpu-significant-performance-drop-and-shadow-quality-regression-in-r182-vs-webgl-r170/89322). Remotion's docs describe Three's WebGPU renderer as experimental — [Remotion docs](https://www.remotion.dev/docs/three-webgpu-canvas).
- **Babylon.js 9.0:** announced 2026-03-26 as the project's largest release. It adds clustered lighting, volumetric lighting, Frame Graph, OpenPBR (alpha), SDF text, animation retargeting, a geospatial camera and 3D Tiles. The Playground gained ESM imports — [Windows Developer Blog, Announcing Babylon.js 9.0](https://blogs.windows.com/windowsdeveloper/2026/03/26/announcing-babylon-js-9-0).
- **Babylon.js latest:** `@babylonjs/core` and `babylonjs` 9.39.0, published 2026-12-08, Apache-2.0 — [npm registry](https://registry.npmjs.org/@babylonjs/core). Releases are very frequent.
- **Babylon.js size (measured):** the single-file UMD `babylonjs/babylon.js` is 9.08 MB raw / 1.98 MB gzipped — [jsDelivr babylonjs](https://cdn.jsdelivr.net/npm/babylonjs@latest/babylon.js). The tree-shakable `@babylonjs/core` ES6 package has 75 MB unpacked on npm. It is intended for bundlers, and its many deep imports make bundler-free use impractical — [npm registry](https://registry.npmjs.org/@babylonjs/core). The bundler-free assessment is an inference from package structure.
- **PlayCanvas:**
  - Engine `playcanvas` 2.24.4 was published 2026-12-09, MIT — [npm registry](https://registry.npmjs.org/playcanvas). There were monthly minor releases through 2026 (v2.15 in Jan through v2.23 in Oct) — [PlayCanvas forum announcements](https://forum.playcanvas.com/c/announcements/3).
  - It is distributed as a tree-shakable ES module, imported as `import * as pc from 'playcanvas'` — [PlayCanvas engine README](https://cdn.jsdelivr.net/npm/playcanvas@2.24.2/README.md).
  - Measured `build/playcanvas.min.mjs` is 2.90 MB raw / 753 KB gzipped — [jsDelivr](https://cdn.jsdelivr.net/npm/playcanvas@latest/build/playcanvas.min.mjs).
- **A-Frame:** 1.8.0, published 2026-06-23, MIT — [npm registry](https://registry.npmjs.org/aframe). Measured `aframe-v1.8.0.min.js` is 1.32 MB raw / 350 KB gzipped. It bundles its own three.js — [jsDelivr](https://cdn.jsdelivr.net/npm/aframe@1.8.0/dist/aframe-v1.8.0.min.js).
- **React-three-fiber:** `@react-three/fiber` 9.8.2, 2026-10-14, MIT — [npm registry](https://registry.npmjs.org/@react-three/fiber). It needs React and in practice JSX compilation, which means a build step.
- **Threlte:** `@threlte/core` 8.7.0, 2026-11-02, MIT — [npm registry](https://registry.npmjs.org/@threlte/core). It needs the Svelte compiler, which means a build step.
- **TresJS (Vue):** shipped an alpha `@tresjs/rapier` on 2026-06-18, which also requires the Vue toolchain — [TresJS releases](https://github.com/Tresjs/tres/releases).

### Inferences
- For a static, bundler-free site, vendor `three.core.min.js` and `three.module.min.js` (about 195 KB gzipped) plus only the addons you need (GLTFLoader, perhaps OrbitControls). Pin the version (r187) and upgrade deliberately; the API changes between releases.
- Use `WebGLRenderer` for maximum compatibility and stability. The WebGPU path (`three/webgpu`) adds about 35 KB gzipped and is the future direction. For a stylized low-poly learning game, WebGL2 is fully sufficient.
- Babylon's appeal is its integrated GUI and inspector. That GUI is unnecessary if dialogue, quizzes and code editors live in the DOM overlay (section 5), and the 2 MB UMD file is heavy for a site add-on.
- The JSX/Svelte/Vue wrappers are ruled out by the no-build constraint.
- Learning curve: Three.js is a rendering library, so you write the game loop, input and state yourself. For a mission/quiz game, that small surface is an advantage.

### Gaps
- No authoritative bundlephobia numbers were fetched; sizes above are my own measurements from jsDelivr (gzip, not brotli).
- No official statement was found on whether Three.js plans to deprecate WebGLRenderer by a specific date.
- Babylon's ES6 package was not tested in a bundler-free setup.

## 2. WebGL2 vs WebGPU support (2026) and fallback

### Takeaway
WebGL2 is effectively universal: caniuse reports 97.26% global usage, Safari since 15. WebGPU now ships in Chrome, Edge, Firefox and Safari. Coverage still has gaps on Linux, on Android outside Chrome 121+/Android 12+, and in Firefox on Intel Macs, Linux and Android. Target WebGL2, optionally use WebGPU via Three's auto-fallback, and keep a non-3D fallback for the ~3% without WebGL2.

### Cited Findings
- **WebGL 2.0:** 97.26% global support. Safari desktop and iOS support it from version 15; Safari 10.1–14.x had it disabled by default — [caniuse WebGL2](https://caniuse.com/webgl2).
- **WebGPU in major browsers (web.dev, 2025-11-25):**
  - Chrome/Edge 113+ on Windows (D3D12), macOS and ChromeOS. Android since Chrome 121 on Android 12+ with Qualcomm/ARM GPUs. Linux is in progress.
  - Firefox 141 on Windows, and Firefox 145 on macOS Tahoe 26 ARM64. Linux, Android and Intel Macs are in progress.
  - Safari on macOS Tahoe 26, iOS 26, iPadOS 26 and visionOS 26.
  - Source: [web.dev "WebGPU is now supported in major browsers"](https://web.dev/blog/webgpu-supported-major-browsers).
- **Global WebGPU estimate:** a 2026 performance guide puts global WebGPU support at roughly 87% per caniuse — [Utsubo, 100 Three.js Tips (updated 2026-09-11)](https://www.utsubo.com/blog/threejs-best-practices-100-tips). This is a secondary figure, not verified directly on caniuse.
- **WebGPU is not automatically faster:** the same guide says it is "not universally faster" and advises profiling before migrating for speed — [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **Built-in fallback:** Three's WebGPURenderer falls back to WebGL 2 automatically — [threejs.org manual](https://threejs.org/manual/en/webgpurenderer).

### Inferences
- Feature-detect at startup with `canvas.getContext('webgl2')`. If it fails, or the user has chosen "2D/text mode", route to a DOM-only version of the missions (see section 5).
- Detecting WebGPU means checking `navigator.gpu` and `requestAdapter()`. Only bother if you adopt WebGPURenderer.

### Gaps
- No live caniuse WebGPU figure was fetched for December 2026.
- Whether Firefox Linux/Android WebGPU shipped during 2026 is unverified.

## 3. Performance on low-end laptops and mobile

### Takeaway
The budget that matters is draw calls, not triangles. Aim for under 100 draw calls and under 100k vertices on mobile, cap devicePixelRatio at 2 (or lower), and keep 3 or fewer dynamic lights with small shadow maps (or baked or no shadows). Use InstancedMesh/BatchedMesh/merging, and textures of 2048 px or less, preferably KTX2. Load per-mission assets lazily, render on demand when nothing moves (battery), and dispose resources between missions.

### Cited Findings
- **Draw-call and vertex budgets:**
  - Mobile: "<100 draw calls and <100,000 vertices if you can" (Don McCurdy, quoted). Desktop handles several hundred to low thousands. Measure with `renderer.info.render.calls` — [Utsubo 2026, three.js r186](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
  - PlayCanvas's guidelines give 100–200 draw calls for low-end mobile — [PlayCanvas optimization guidelines](https://developer.playcanvas.com/user-manual/optimization/guidelines/).
- **Instancing and merging:**
  - One case study cut draw calls from 387 to 42 with instancing plus merging, and mobile FPS rose from about 10 to about 30 — [three.js forum](https://discourse.threejs.org/t/cutting-webgl-draw-calls-with-instancedmesh-and-explicit-geometry-disposal/97954).
  - Instancing is for the same shape with many transforms; merging is for different shapes in a static layout — [tutorial](https://jvinhit.github.io/blog/threejs-08-performance-and-instancing/).
  - BatchedMesh has been available since r159 — [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **Textures:**
  - Keep textures at 2048 px or less unless they are hero assets.
  - A 4096² RGBA texture is 64 MiB of VRAM (about 85 MiB with mips). A 200 KB PNG at 2048² becomes about 21 MiB of VRAM.
  - KTX2 typically uses 4–8× less GPU memory.
  - Source: [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **Geometry compression:**
  - Draco shrinks geometry about 95% in many cases (gltf-transform docs); Cesium samples saw 87–89%.
  - Quantization cuts vertex size from 32 to about 16–20 bytes.
  - Use 16-bit indices under 65,536 vertices.
  - Source: [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **Lights and shadows:**
  - Use 3 or fewer dynamic lights. Each PointLight shadow renders the scene 6×.
  - Mobile shadow maps should be 512–1024.
  - Set `shadow.autoUpdate=false` for static scenes.
  - Source: [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **Fill rate and frame timing:**
  - Cap pixel ratio with `Math.min(devicePixelRatio, 2)`.
  - Half-resolution post-processing can roughly double FPS in fill-bound scenes.
  - Use `compileAsync` during loading to avoid shader hitches.
  - Render on demand for static scenes.
  - Source: [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **Memory hygiene:**
  - Dispose geometries, materials, textures and render targets.
  - `close()` ImageBitmaps from GLTF.
  - Watch `renderer.info.memory` for steady growth.
  - Source: [Utsubo](https://www.utsubo.com/blog/threejs-best-practices-100-tips).
- **meshopt decoder:** three's meshopt decoder (`examples/jsm/libs/meshopt_decoder.module.js`) uses `WebAssembly.instantiate`, so it is WASM-based. `meshoptimizer` 1.3.0 is MIT, 2026-09-25 — [jsDelivr source](https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/meshopt_decoder.module.js), [npm](https://registry.npmjs.org/meshoptimizer).

### Inferences
- For a stylized low-poly educational game:
  - Use flat or vertex-colored materials (MeshLambert or MeshToon) with a shared small palette texture atlas. This needs few draw calls and almost no texture memory.
  - Each mission scene can stay well under 50 draw calls.
- Avoid real-time shadows entirely, or use a single directional light with a 512–1024 map. Fake contact shadows with blob decals.
- Use a simple render loop that stops requestAnimationFrame when the tab is hidden (`visibilitychange`), when a DOM modal (quiz or code editor) is open, or when nothing is animating. This saves battery on laptops and phones.
- Lazy loading:
  - Use a dynamic `import()` of the 3D engine only when the user enters the game route, so the existing site's pages don't pay about 195 KB.
  - Load each mission's GLB on entry.
- Asset compression is a trade-off. Draco, meshopt and KTX2 all need WASM decoders and a CSP change (section 7). For small low-poly kits (tens of KB per GLB), uncompressed GLB with quantization (gltf-transform `quantize`, no decoder needed) and gzip from GitHub Pages may be enough. That keeps `script-src 'self'` untouched.
- Target 60 fps (16.7 ms per frame), with graceful degradation to 30 fps on low-end devices. Expose a "low quality" toggle: pixel ratio 1, no shadows, no post-processing.

### Gaps
- Primary gltf-transform documentation was not fetched directly; the compression percentages come via the Utsubo guide.
- Whether `KHR_mesh_quantization` decodes without any extension loader in GLTFLoader r187 was not verified in source (believed natively supported).

## 4. Asset sourcing (permissive licenses) vs procedural geometry

### Takeaway
Kenney and Quaternius publish CC0 low-poly packs: no attribution needed, commercial use OK, mostly glTF/GLB/FBX/OBJ. Poly Pizza is mixed: mostly CC-BY (attribution required) with a CC0 subset, so check each model. Procedural geometry built from three.js primitives (Box, Cylinder, Capsule, Extrude, Lathe) plus InstancedMesh is a viable zero-asset alternative for abstract "systems" scenes.

### Cited Findings
- **Kenney:** tens of thousands of assets, all CC0 — [Cinevva guide 2026](https://app.cinevva.com/guides/free-3d-model-sites). An example pack page shows CC0 — [kenney.nl Food Kit](https://kenney.nl/assets/food-kit). There is a FAQ on commercial use — [kenney.nl support](https://kenney.nl/support).
- **Quaternius:** CC0. One guide counts about 79 packs and about 1,148 models — [GameFromScratch](https://gamefromscratch.com/quaternius-free-3d-assets/), [Cinevva](https://app.cinevva.com/guides/free-3d-model-sites).
- **Poly Pizza:** mostly CC-BY with a CC0 subset. It includes the archived Google Poly collection; check per-model licenses — [Cinevva](https://app.cinevva.com/guides/game-assets-guide).
- **Three.js primitives:** the r187 exports include `BoxGeometry`, `CapsuleGeometry`, `CylinderGeometry`, `ExtrudeGeometry`, `LatheGeometry`, `TubeGeometry`, `InstancedMesh`, `BatchedMesh` and `MeshToonMaterial` — [three.module.js r187](https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js).

### Inferences
- Mix the two approaches. Use procedural primitives for "infrastructure" metaphors (servers as boxes, pipes as tubes, data packets as instanced spheres) and Kenney/Quaternius CC0 kits for characters and props.
- Keep a `CREDITS`/`LICENSES` file anyway. If any Poly Pizza CC-BY model is used, add a visible attribution.
- Matching one art pack's palette and style keeps the look cohesive and textures minimal.

### Gaps
- The license statements come from third-party guides plus one Kenney asset page. Quaternius's own license page and Poly Pizza's license page were not fetched; verify per asset before shipping.

## 5. Accessibility for 3D web games

### Takeaway
Canvas/WebGL content is invisible to assistive technology. Put all text-heavy and decision-making content in real DOM elements over the canvas: dialogue, objectives, quizzes, code editors, menus and HUD. Make every mission completable by keyboard and in a non-3D "text/2D mode". Honor `prefers-reduced-motion`. Implement the Game Accessibility Guidelines "basic" tier and target WCAG 2.2 AA for the DOM parts.

### Cited Findings
- **GAG basic tier:** it is a prioritization aid; basic items are easy to implement, wide-reaching, and apply to almost all mechanics — [gameaccessibilityguidelines.com](https://gameaccessibilityguidelines.com/). The tiers are not equivalent to WCAG A/AA/AAA and cannot be used as audit benchmarks — [Springer gap analysis 2018](https://rd.springer.com/chapter/10.1007/978-3-319-94277-3_43).
- **Basic items relevant here** — [GAG Basic](https://gameaccessibilityguidelines.com/basic/):
  - remappable controls
  - UI accessible with the same input as gameplay
  - simple controls or a simpler alternative
  - adjustable game speed
  - player-paced text prompts
  - interactive tutorials
  - simple, clear language
  - start without deep menu navigation
  - readable default font size
  - high contrast for text/UI
  - no essential info conveyed by color alone or by sound alone
  - appropriate default field of view (3D)
  - avoid flicker and repetitive patterns
  - large, well-spaced interactive elements
  - save/remember all settings
  - a wide choice of difficulty levels
  - describe accessibility features in-game and on the website
- **Web games and WCAG:**
  - Canvas/WebGL makes every browser a game runtime, and WCAG may not cover game needs — [Springer gap analysis](https://rd.springer.com/chapter/10.1007/978-3-319-94277-3_43). W3C RQTF also has a gaming accessibility gap analysis — [W3C RQTF](https://w3c.github.io/rqtf/gaming-accessibility-gap-analysis.html).
  - YouTube Playables certification asks for best effort toward WCAG AA — [Google Playables a11y requirements](https://developers.google.com/youtube/gaming/playables/certification/requirements_accessibility).
- **UI text over a canvas:** use rem units, a text-size setting, and solid or semi-transparent backgrounds behind text overlaid on the canvas — [abratabia guide](https://www.abratabia.com/game-accessibility/accessibility-guidelines.php).
- **`prefers-reduced-motion`:**
  - `reduce` signals a request to minimize non-essential motion. Scaling and panning large objects can trigger vestibular discomfort.
  - Baseline widely available since January 2020 — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion).
  - JS detection is via `matchMedia('(prefers-reduced-motion: reduce)')` with a `change` listener (standard API; MDN page did not show JS).
- **WCAG 2.2 criteria that apply to the DOM layer** — [WCAG 2.2](https://www.w3.org/TR/WCAG22/):
  - 2.1.1 Keyboard (A)
  - 2.4.7 Focus Visible (AA)
  - 1.4.3 Contrast Minimum 4.5:1 (AA)
  - 1.4.11 Non-text Contrast 3:1 (AA)
  - 2.2.1 Timing Adjustable (A)
  - 2.3.1 Three Flashes (A)
  - 2.3.3 Animation from Interactions (AAA)
  - 1.4.1 Use of Color (A)
  - 4.1.2 Name, Role, Value (A)

### Inferences
- Make the canvas decorative (`aria-hidden="true"` or `role="img"` with a live text description of the scene state). Give the game's real semantics to the DOM:
  - an objectives list
  - an `aria-live="polite"` region for narration and events
  - `<dialog>` for dialogue and quizzes
  - native `<button>` choices
- Movement design: use click/tap- or key-to-select points of interest (Tab or arrow keys cycle "hotspots"; Enter interacts) rather than requiring free WASD navigation. This makes keyboard-only and switch access straightforward and reduces motion sickness. WASD/arrow free-roam can be optional.
- Reduced motion: disable camera bobbing, swoops, screen shake, auto-rotate and parallax. Use cuts or fades instead of fly-throughs. Also provide an in-game toggle that defaults from the media query and persists in localStorage.
- A 2D/text fallback mode that reuses the same mission state machine and DOM UI, with no canvas, also serves the ~3% without WebGL2, very low-end devices, and screen reader users.
- Pause the game automatically whenever a DOM overlay is open, so text is always player-paced.

### Gaps
- No GAG item specifically about canvas or DOM layering was found. The DOM-overlay recommendation is an inference from WCAG and general practice.

## 6. Architecture: DOM overlay, mission state machine, localStorage, hash router, physics

### Takeaway
Use a thin layered architecture:
- A route module (`#/game/...`) that lazy-imports the game.
- A pure-JS mission state machine (data-driven missions as JSON or JS objects) that owns progress and emits events.
- A Three.js "view" that renders the current state.
- A DOM overlay layer for all text and interaction.
- A versioned localStorage save.

Physics is generally unnecessary for a learning game. Tweened transforms and simple raycast picking suffice. If needed, Rapier (WASM, actively maintained) beats cannon-es (last release 2022).

### Cited Findings
- **Physics engines:**
  - `cannon-es` latest is 0.20.0, published 2022-08-12, with no npm activity since — [npm registry](https://registry.npmjs.org/cannon-es). A forum commenter calls it "on life support", with only minor fixes — [three.js forum](https://discourse.threejs.org/t/rapier-vs-cannon-performance/53475/4).
  - `@dimforge/rapier3d-compat` 0.21.0 was published 2026-09-25, Apache-2.0, as a WASM binding — [npm registry](https://registry.npmjs.org/@dimforge/rapier3d-compat). TresJS's June 2026 physics integration builds on it — [TresJS releases](https://github.com/Tresjs/tres/releases).
- **Three.js picking and animation:** Raycaster, AnimationMixer, `Clock`/`Timer` and keyframe tracks ship in core three.js r187, so no extra library is needed for picking or simple animation — [three.module.js r187 exports](https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js).
- **three-mesh-bvh:** 0.10.1 (2026-12-09, MIT) accelerates raycasting on complex meshes if needed — [npm registry](https://registry.npmjs.org/three-mesh-bvh).

### Inferences
- Suggested modules (ES modules, no build):
  - `game/main.js`: entry, dynamic import target.
  - `game/state.js`: mission FSM, events via `EventTarget`.
  - `game/missions/*.js`: data.
  - `game/view3d.js`: Three.js scene, camera, render loop.
  - `game/ui.js`: DOM overlay, `<dialog>` and focus management.
  - `game/save.js`: localStorage.
  - `game/input.js`: keyboard/pointer mapping and remapping.
  - `game/view2d.js`: fallback renderer of the same state.
- Mission FSM:
  - Mission states: `locked → available → briefing → active(step n) → review → complete`.
  - Each step has a type (`dialogue`, `explore`, `quiz`, `code`, `choice`) and a completion predicate.
  - The 3D view only highlights targets and plays effects. All correctness logic lives in plain JS, so it is testable without WebGL.
- Saving:
  - Use a key like `siteName.game.v1` holding JSON `{version, missions:{id:{status, step, score}}, settings:{reducedMotion, textSize, quality, keymap}}`.
  - Wrap reads in try/catch, because storage can be blocked (private mode, quota); fall back to in-memory.
  - Add a migration function keyed on `version`.
  - Save on step completion, not every frame.
- Hash router integration:
  - Register `#/game`, `#/game/mission/<id>` and similar routes. On enter, `await import('./game/main.js')` and mount into a container. On leave, call `dispose()`: cancel rAF, dispose renderer, geometries and textures, and remove listeners.
  - Use the hash for deep-linking to missions; don't push hash changes per step.
  - Handle the WebGL "context lost" event by showing the 2D fallback.
- DOM overlay layout:
  - The canvas sits absolutely positioned in a container, with the overlay `div` above it (`pointer-events: none` on the overlay root, `auto` on panels).
  - Code editors: a plain `<textarea>` with monospace styling is accessible and has no dependencies. Heavier editors (CodeMirror 6) would need vendoring as ES modules. CodeMirror 6 is distributed as many packages and may need a bundler or a pre-bundled vendor file — not verified here.

### Gaps
- No source was fetched on whether CodeMirror 6 can run as self-hosted ESM without a build step.
- The architecture recommendations are design inferences, not cited best-practice documents.

## 7. CSP implications: self-hosting, import maps, WASM decoders, workers

### Takeaway
With `script-src 'self'` and no inline scripts:
- Self-host (vendor) all library files on the same origin. A CDN would need `script-src` to list that origin.
- Import maps are always inline (no `src` allowed). Either add the import map's sha256 hash to the CSP, or avoid import maps by rewriting addons' `'three'` imports to relative paths when vendoring.
- Draco, KTX2/Basis and meshopt decoders use WebAssembly and require `'wasm-unsafe-eval'`. Three's DRACOLoader and KTX2Loader also spawn workers from Blob URLs, which requires `worker-src blob:`.
- The simplest strict-CSP-compatible path is plain or quantized GLB plus PNG/WebP textures, with no WASM decoders and no physics WASM.

### Cited Findings
- **Import maps:** `src`, `integrity` and similar attributes "must not be specified", so the import map must be inline JSON. Multiple import maps are allowed and merged. Baseline widely available since March 2023 — [MDN importmap](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script/type/importmap).
- **Import maps under CSP:**
  - Inline import maps are subject to `script-src` and can be allowed with a sha256 hash. A Firefox web-platform test demonstrates a hash-allowed import map — [WPT import-maps/csp/hash.html](https://sources.debian.org/src/firefox/149.0-1/testing/web-platform/tests/import-maps/csp/hash.html).
  - Microsoft's Blazor guidance recommends a nonce or hash rather than `'unsafe-inline'` — [itechguides summary](https://www.itechguides.com/blazor-csp-choose-an-import-map-nonce-or-sri-hash/).
  - A CSP Level 3 draft (April 2026) lets hash sources match external scripts that carry integrity metadata — [W3C CSP3 WD 2026-04-19](https://www.w3.org/TR/2026/WD-CSP3-20260419/).
- **Three.js decoder internals:**
  - Three's core build uses relative imports (`./three.core.js`), while addons import bare `'three'` — [three.module.js source](https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js).
  - DRACOLoader r187 builds its worker source with `URL.createObjectURL(new Blob([body]))` and `new Worker(this.workerSourceURL)`. It uses the WASM decoder unless WebAssembly is missing or `type: 'js'` is set — [DRACOLoader.js r187](https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/DRACOLoader.js).
  - KTX2Loader r187 does the same (Blob-URL worker) — [KTX2Loader.js r187](https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/KTX2Loader.js).
  - The meshopt decoder calls `WebAssembly.instantiate` — [meshopt_decoder.module.js](https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/meshopt_decoder.module.js).
- **`'wasm-unsafe-eval'`:** it permits WebAssembly compilation without allowing JS `eval`/`new Function`, unlike `'unsafe-eval'` — [Apryse CSP docs](https://docs.apryse.com/web/faq/content-security-policy), [PlayCanvas forum](https://forum.playcanvas.com/t/compile-error-unsafe-eval/40858).
- **Older CSP reports:**
  - Users hit CSP errors loading Draco via GLTF and were told to add `'unsafe-eval'`. Switching to the JS decoder then hit a worker-CSP error — [three.js forum](https://discourse.threejs.org/t/how-to-set-content-security-policy-for-usegltfs/51398).
  - Three's older Basis transcoder used `new Function(...)` and broke under strict CSP — [Basis transcoder README](https://cdn.jsdelivr.net/npm/architwin@1.18.5/bundle/vendors/three/0.146.0/libs/basis/README.md). A grep of r187's `libs/basis/basis_transcoder.js` found 0 occurrences of `new Function` (my check), suggesting this is resolved, but it was not runtime-tested.
- **Same issue in Babylon:** Babylon users report Draco/KTX2/Havok CSP violations — [Babylon forum, Draco](https://forum.babylonjs.com/t/draco-loader-violates-csp-in-chrome-extension-because-of-unsafe-eval/36181/3), [Babylon forum, KTX2](https://forum.babylonjs.com/t/csp-violation-during-ktx2-decoder-load/47937), [Babylon forum, Havok](https://forum.babylonjs.com/t/havok-physics-load-error-unsafe-eval-in-a-browser-extension-a-content-security-policy-constrained-environment/55326).

### Inferences
- **GitHub Pages and CSP headers:** GitHub Pages cannot set custom HTTP headers (general knowledge, not fetched this session). The site's CSP is therefore presumably a `<meta http-equiv="Content-Security-Policy">` tag. The meta tag supports `script-src`, `worker-src` and hashes, but not `frame-ancestors` or `report-uri`.
- **Recommended zero-CSP-change setup:**
  1. Vendor `three.core.min.js` and `three.module.min.js` into e.g. `/vendor/three/r187/`.
  2. Copy the needed addons (GLTFLoader, utils) and rewrite `from 'three'` to the relative vendored path with a one-line sed script, committed as `scripts/vendor-three.sh` for deterministic upgrades.
  3. Import with relative URLs and use no import map.
  4. Ship uncompressed or quantized GLB; gzip comes from Pages.
  5. Load nothing via Blob workers.
- **If compression is needed later:** add `'wasm-unsafe-eval'` to `script-src` and `worker-src 'self' blob:` (worker-src falls back to script-src when absent). Alternatively, patch the loader to use a same-origin worker file instead of a Blob URL. Document this as a deliberate CSP relaxation. `'wasm-unsafe-eval'` is far narrower than `'unsafe-eval'`.
- Rapier's `-compat` build embeds WASM as base64 and instantiates it at runtime, so it would also need `'wasm-unsafe-eval'`. This is a further reason to avoid physics. (The base64 embedding is general knowledge of the package, not verified in source this session.)
- Avoid CDNs both for CSP simplicity and for privacy and robustness. Self-hosting on GitHub Pages costs about 195 KB gzipped once and is then cached.

### Gaps
- None of these was tested in a real browser:
  - whether DRACOLoader/KTX2Loader r187 work with `'wasm-unsafe-eval'` plus `worker-src blob:` in all browsers, or whether Safari needs anything extra
  - whether A-Frame or PlayCanvas need `unsafe-eval` under strict CSP (a PlayCanvas forum thread discusses an unsafe-eval compile error, but the details were not read)
- Exact `worker-src` fallback semantics are from general CSP knowledge; no CSP3 section was fetched.
