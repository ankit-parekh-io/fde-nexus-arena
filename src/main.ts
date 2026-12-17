import "./styles.css";
import "./journey/ui.ts";
import { loadJourney, newJourney, nextLevel, writeJourney, type Journey } from "./journey/progress.ts";
import { createPersistenceSession } from "./journey/persistence.ts";

const canvas = document.querySelector<HTMLCanvasElement>("#scene")!;
const app = document.querySelector("fde-journey")!;

const debug = new URLSearchParams(location.search).has("debug");
const persistence = createPersistenceSession<Journey>(
  () => {
    let recovered = false;
    const value = loadJourney(localStorage, () => { recovered = true; });
    return { value, recovered };
  },
  next => writeJourney(localStorage, next),
  newJourney,
  message => { app.storageNotice = message; },
  sample => { if (debug) window.dispatchEvent(new CustomEvent("fde:persistence", { detail: sample })); },
  () => performance.now()
);
const journey = persistence.load();
app.save = next => { persistence.save(next); };
app.start(journey);

// The campus is decoration plus a second way to pick levels. Everything also works from the HTML
// panels, so a device without WebGPU or WebGL 2 still gets the full game.
async function startCampus() {
  document.body.dataset.rendering = "fallback";
  try {
    const [{ Engine }, { supportsWebGL2 }, { createCampusMap }] = await Promise.all([
      import("./engine/engine.ts"), import("./engine/renderer.ts"), import("./journey/campus-scene.ts")
    ]);
    if (!navigator.gpu && !supportsWebGL2()) throw new Error("No WebGPU or WebGL 2");
    delete document.body.dataset.rendering;
    const engine = await Engine.start(canvas);
    const reducedMotion = app.journey.settings.reducedMotion || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const map = createCampusMap({ canvas, camera: engine.camera, journey: app.journey, reducedMotion });
    map.onPick = target => app.pick(target);
    map.onLabels = labels => app.placeLabels(labels);
    engine.setScene(map);
    app.onScreen = screen => engine.setPaused(screen === "level");
    engine.setPaused(app.screen === "level");
    app.map = map;
    app.applyTheme();
    app.applyMotion();
    map.focusZone(nextLevel(app.journey)?.zone.id ?? "orientation");
    if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { __fde: { app, engine, map } });
  } catch (error) {
    console.warn("3D campus unavailable; using the 2D map panels.", error);
    document.body.dataset.rendering = "fallback";
  }
}

void startCampus();
