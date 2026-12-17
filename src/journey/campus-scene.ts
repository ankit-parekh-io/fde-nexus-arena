// FDE Campus: a bright, sunny waterfront tech campus. Each zone is a corporate building whose
// windows light up once it opens; Orientation's levels are glowing pads along the main walkway.
// The scene only shows state; progress rules live in progress.ts.
import {
  BackSide, BoxGeometry, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, CurvePath, CylinderGeometry,
  DirectionalLight, Float32BufferAttribute, Fog, Group, HemisphereLight, LineCurve3, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, OctahedronGeometry, PerspectiveCamera, PlaneGeometry, PointLight,
  QuadraticBezierCurve3, RepeatWrapping, RingGeometry, Scene,
  SphereGeometry, SRGBColorSpace, TorusGeometry, Vector2, Vector3, Raycaster
} from "three/webgpu";
import type { SceneModule } from "../engine/engine.ts";
import { levelState, spotlight, zoneState, type Journey } from "./progress.ts";
import type { MapLabel, MapPick, MapView } from "./ui.ts";
import { zones, type LandmarkKind } from "./zones.ts";

// A cheerful, saturated daytime palette: lime lawns, turquoise water, cream paths, candy accents.
const colors = {
  lawn: 0x86d84e, lawnDark: 0x6cc23c, sand: 0xf6dfa4, water: 0x35cde3, concrete: 0xfbe9c4, asphalt: 0x7486b3,
  lane: 0xffffff, curb: 0xf0d79b, wall: 0xfff7ea, wallDark: 0x7b5cd6, glass: 0x7fd8ff, glassDark: 0x9eaec4,
  window: 0x9ff0ff, accent: 0xffc93c, wood: 0xd99a5b, metal: 0xc9d2e3, hedge: 0x3fb52f,
  coral: 0xff6b6b, sky: 0x4fb3ff, mint: 0x2ec4b6, purple: 0x8b6cf0, pink: 0xff7eb6, gold: 0xffb020,
  padLocked: 0xc9bfef, padOpen: 0xffffff, padDone: 0xffc93c, marker: 0xff4f6d
};

type Std = Partial<{ emissive: number; emissiveIntensity: number; roughness: number; metalness: number; transparent: boolean; opacity: number }>;
const mat = (color: number, extra: Std = {}) => new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra });
const box = (w: number, h: number, d: number, material: MeshStandardMaterial | MeshBasicMaterial, x = 0, y = 0, z = 0) => {
  const m = new Mesh(new BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  return m;
};
const cyl = (rt: number, rb: number, h: number, material: MeshStandardMaterial, x = 0, y = 0, z = 0, seg = 16) => {
  const m = new Mesh(new CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y, z);
  return m;
};

// A rooftop sign with the building's name, drawn once into a canvas texture.
function sign(text: string, width: number, color = "#8b6cf0") {
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 96;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(0, 0, 512, 96, 40);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "900 54px ui-rounded, Nunito, system-ui, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 50, 480);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return new Mesh(new PlaneGeometry(width, width * 96 / 512), new MeshBasicMaterial({ map: texture, transparent: true }));
}

// Lit-window texture for the distant skyline.
function windowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 2; y < 64; y += 8) for (let x = 2; x < 64; x += 8) {
    if (Math.random() < 0.45) continue;
    ctx.fillStyle = Math.random() < 0.7 ? "#ffffff" : "#bff3ff";
    ctx.fillRect(x, y, 4, 4);
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

// ---- buildings ------------------------------------------------------------------------------
// Each building gets a `lights` material: its windows. Open zones light up; closed ones stay dark.

type Building = { group: Group; height: number; lights: MeshStandardMaterial; animate?: (t: number) => void };

/** A modern office block: solid floor plates with continuous ribbon windows between them. */
function officeBlock(w: number, d: number, floors: number, floorH: number, lights: MeshStandardMaterial, wall = mat(colors.wall)) {
  const g = new Group();
  for (let i = 0; i < floors; i++) {
    const y = i * floorH;
    g.add(box(w, floorH * 0.32, d, wall, 0, y + floorH * 0.16, 0));
    g.add(box(w - 0.12, floorH * 0.68, d - 0.12, lights, 0, y + floorH * 0.66, 0));
  }
  g.add(box(w + 0.1, 0.18, d + 0.1, wall, 0, floors * floorH + 0.09, 0));
  return g;
}

function academy(lights: MeshStandardMaterial): Building {
  const g = new Group();
  g.add(officeBlock(6, 4, 4, 0.9, lights));
  // Entrance canopy and glass lobby facing the walkway.
  g.add(box(2.6, 0.14, 1.4, mat(colors.coral), 0, 1.05, 2.6));
  for (const x of [-1.1, 1.1]) g.add(cyl(0.06, 0.06, 1, mat(colors.metal), x, 0.5, 3.15, 8));
  const name = sign("FDE ACADEMY", 4, "#ff6b6b");
  name.position.set(0, 3.95, 2.06);
  g.add(name);
  return { group: g, height: 3.8, lights };
}

function tower(lights: MeshStandardMaterial): Building {
  const g = new Group();
  const lower = officeBlock(4.2, 4.2, 6, 0.9, lights);
  const upper = officeBlock(3.2, 3.2, 5, 0.9, lights, mat(colors.sky));
  upper.position.y = 5.5;
  upper.rotation.y = Math.PI / 4;
  g.add(lower, upper);
  const spire = cyl(0.05, 0.08, 1.6, mat(colors.metal), 0, 10.9, 0, 6);
  const beacon = new Mesh(new SphereGeometry(0.12, 8, 6), mat(colors.marker, { emissive: colors.marker, emissiveIntensity: 2 }));
  beacon.position.y = 11.75;
  g.add(spire, beacon);
  const name = sign("ENGINEERING", 3, "#4fb3ff");
  name.position.set(0, 5.2, 2.12);
  g.add(name);
  return { group: g, height: 11.9, lights, animate: t => { beacon.visible = Math.sin(t * 3) > -0.3; } };
}

function datacenter(lights: MeshStandardMaterial): Building {
  const g = new Group();
  const wall = mat(colors.wall);
  g.add(box(7.5, 2.2, 4.4, wall, 0, 1.1, 0));
  g.add(box(7.6, 0.18, 4.5, mat(colors.mint), 0, 2.27, 0));
  // Rooftop cooling units with fans.
  const fans: Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const x = -2.7 + i * 1.8;
    g.add(box(1.3, 0.5, 1.3, mat(colors.metal), x, 2.6, -0.6));
    const fan = box(0.9, 0.04, 0.12, mat(colors.wallDark), x, 2.88, -0.6);
    fans.push(fan);
    g.add(fan);
  }
  // A strip of status LEDs along the front, the only "windows" a data center has.
  const leds: Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const led = box(0.22, 0.08, 0.04, lights, -3.25 + i * 0.5, 1.5, 2.22);
    leds.push(led);
    g.add(led);
  }
  g.add(box(1.4, 1.5, 0.1, mat(colors.glassDark, { metalness: 0.4, roughness: 0.2 }), 2.6, 0.75, 2.22));
  const name = sign("DATA CENTER", 3, "#2ec4b6");
  name.position.set(-0.8, 1.95, 2.23);
  g.add(name);
  return {
    group: g, height: 3.1, lights,
    animate: t => {
      fans.forEach((fan, i) => { fan.rotation.y = t * 6 + i; });
      leds.forEach((led, i) => { led.visible = Math.sin(t * 4 + i * 1.7) > -0.6; });
    }
  };
}

function soc(lights: MeshStandardMaterial): Building {
  const g = new Group();
  g.add(officeBlock(5, 3.6, 3, 0.95, lights, mat(colors.purple)));
  // Radar dish on the roof, slowly sweeping.
  const radar = new Group();
  radar.add(cyl(0.08, 0.12, 0.8, mat(colors.metal), 0, 0.4, 0, 8));
  const dish = new Mesh(new SphereGeometry(0.75, 16, 8, 0, Math.PI * 2, 0, Math.PI / 3.2), mat(0xf0f0f0, { roughness: 0.4 }));
  dish.rotation.x = -Math.PI / 2.4;
  dish.position.y = 0.95;
  radar.add(dish);
  radar.position.set(1.2, 2.95, -0.5);
  g.add(radar);
  // Perimeter fence with a gate barrier: security is the point.
  const fence = mat(0x9aa1ab, { metalness: 0.5, roughness: 0.4 });
  for (const [x, z, w, d] of [[0, -2.8, 7.2, 0.05], [-3.6, 0, 0.05, 5.6], [3.6, 0, 0.05, 5.6], [-2.2, 2.8, 2.8, 0.05], [2.2, 2.8, 2.8, 0.05]] as const) {
    g.add(box(w, 0.55, d, fence, x, 0.28, z));
  }
  const barrier = box(1.5, 0.08, 0.08, mat(colors.marker, { emissive: colors.marker, emissiveIntensity: 0.4 }), 0, 0.55, 2.8);
  g.add(barrier);
  const name = sign("SECURITY OPS", 3, "#7b5cd6");
  name.position.set(0, 3.15, 1.82);
  g.add(name);
  return { group: g, height: 4.2, lights, animate: t => { radar.rotation.y = t * 0.8; } };
}

function studio(lights: MeshStandardMaterial): Building {
  const g = new Group();
  const lower = officeBlock(4.6, 3.4, 1, 1.1, lights, mat(colors.wall));
  const upper = officeBlock(3.6, 3, 1, 1.1, lights, mat(colors.pink));
  upper.position.set(0.9, 1.28, -0.2); // cantilevered top floor
  g.add(lower, upper);
  const name = sign("STRATEGY STUDIO", 3, "#ff5fa2");
  name.position.set(0.9, 2.75, 1.32);
  g.add(name);
  return { group: g, height: 2.6, lights };
}

function clienthq(lights: MeshStandardMaterial): Building {
  const g = new Group();
  const glass = mat(colors.gold, { roughness: 0.35 });
  g.add(officeBlock(3.6, 3.6, 12, 0.85, lights, glass));
  // Helipad on the roof.
  g.add(cyl(1.3, 1.3, 0.12, mat(colors.purple), 0, 10.32, 0, 24));
  const h = new Mesh(new TorusGeometry(0.9, 0.05, 4, 32), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }));
  h.rotation.x = Math.PI / 2;
  h.position.y = 10.4;
  g.add(h);
  const name = sign("CLIENT HQ", 2.6, "#f08a00");
  name.position.set(0, 9.6, 1.82);
  g.add(name);
  return { group: g, height: 10.5, lights };
}

const builders: Record<LandmarkKind, (lights: MeshStandardMaterial) => Building> = { academy, tower, datacenter, soc, studio, clienthq };

// ---- campus furniture -----------------------------------------------------------------------

function strip(from: Vector3, to: Vector3, width: number, material: MeshStandardMaterial, y: number) {
  const length = from.distanceTo(to);
  const m = box(width, 0.04, length, material, (from.x + to.x) / 2, y, (from.z + to.z) / 2);
  m.rotation.y = Math.atan2(to.x - from.x, to.z - from.z);
  return m;
}

function car(color: number) {
  const g = new Group();
  g.add(box(0.75, 0.28, 1.5, mat(color, { metalness: 0.5, roughness: 0.35 }), 0, 0.22, 0));
  g.add(box(0.65, 0.24, 0.8, mat(colors.glassDark, { metalness: 0.5, roughness: 0.2 }), 0, 0.48, -0.1));
  return g;
}

// A little round-headed figure. Legs and arms hang from pivots so they can swing as it walks.
type Figure = { group: Group; legs: [Group, Group]; arms: [Group, Group] };
type Look = { shirt: number; pants: number; skin: number; hair: number; pack?: number };
function figure({ shirt, pants, skin, hair, pack }: Look): Figure {
  const g = new Group();
  const limb = (x: number, y: number, w: number, h: number, material: MeshStandardMaterial) => {
    const pivot = new Group();
    pivot.position.set(x, y, 0);
    pivot.add(box(w, h, w, material, 0, -h / 2, 0));
    g.add(pivot);
    return pivot;
  };
  const legs: [Group, Group] = [limb(-0.09, 0.42, 0.13, 0.4, mat(pants)), limb(0.09, 0.42, 0.13, 0.4, mat(pants))];
  const top = mat(shirt);
  g.add(box(0.36, 0.42, 0.24, top, 0, 0.63, 0));
  const arms: [Group, Group] = [limb(-0.24, 0.8, 0.1, 0.36, top), limb(0.24, 0.8, 0.1, 0.36, top)];
  const head = new Mesh(new SphereGeometry(0.19, 16, 12), mat(skin, { roughness: 0.7 }));
  head.position.y = 1.03;
  const hairCap = new Mesh(new SphereGeometry(0.205, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(hair, { roughness: 0.8 }));
  hairCap.position.set(0, 1.05, -0.02);
  hairCap.rotation.x = -0.25;
  g.add(head, hairCap);
  if (pack) g.add(box(0.3, 0.34, 0.14, mat(pack), 0, 0.66, -0.19));
  return { group: g, legs, arms };
}

// Swing a figure's arms and legs; amount 0 is standing still.
function stride(f: Figure, phase: number, amount: number) {
  const swing = Math.sin(phase) * 0.6 * amount;
  f.legs[0].rotation.x = swing; f.legs[1].rotation.x = -swing;
  f.arms[0].rotation.x = -swing; f.arms[1].rotation.x = swing;
}

// A closed lane around the ring road: straight sides joined by rounded corners.
function ringLane(hx: number, hz: number, r: number) {
  const lane = new CurvePath<Vector3>();
  const p = (x: number, z: number) => new Vector3(x, 0, z);
  lane.add(new LineCurve3(p(-hx + r, -hz), p(hx - r, -hz)));
  lane.add(new QuadraticBezierCurve3(p(hx - r, -hz), p(hx, -hz), p(hx, -hz + r)));
  lane.add(new LineCurve3(p(hx, -hz + r), p(hx, hz - r)));
  lane.add(new QuadraticBezierCurve3(p(hx, hz - r), p(hx, hz), p(hx - r, hz)));
  lane.add(new LineCurve3(p(hx - r, hz), p(-hx + r, hz)));
  lane.add(new QuadraticBezierCurve3(p(-hx + r, hz), p(-hx, hz), p(-hx, hz - r)));
  lane.add(new LineCurve3(p(-hx, hz - r), p(-hx, -hz + r)));
  lane.add(new QuadraticBezierCurve3(p(-hx, -hz + r), p(-hx, -hz), p(-hx + r, -hz)));
  return lane;
}

function lamp(bulb: MeshStandardMaterial) {
  const g = new Group();
  g.add(cyl(0.04, 0.05, 1.6, mat(colors.purple), 0, 0.8, 0, 6));
  g.add(box(0.36, 0.06, 0.14, mat(colors.purple), 0.12, 1.62, 0));
  g.add(box(0.26, 0.03, 0.1, bulb, 0.16, 1.58, 0));
  return g;
}

// ---- the scene ------------------------------------------------------------------------------

type Options = { canvas: HTMLCanvasElement; camera: PerspectiveCamera; journey: Journey; reducedMotion: boolean };

export type CampusMap = SceneModule & MapView & {
  onPick: (target: MapPick) => void;
  onLabels: (labels: MapLabel[]) => void;
};

export function createCampusMap({ canvas, camera, journey: initial, reducedMotion: initialMotion }: Options): CampusMap {
  const scene = new Scene();
  scene.background = new Color(0x8fd6ff);
  const fog = new Fog(0xc9eeff, 60, 150);
  scene.fog = fog;

  // Sky: a big inside-out sphere shaded from overhead to the horizon. Day is bright blue to a
  // pale haze; night (dark theme) is deep navy to violet.
  const skyGeometry = new SphereGeometry(150, 32, 16);
  const skyPosition = skyGeometry.getAttribute("position");
  skyGeometry.setAttribute("color", new Float32BufferAttribute(new Array(skyPosition.count * 3).fill(1), 3));
  const paintSky = (topHex: number, midHex: number, lowHex: number) => {
    const top = new Color(topHex), mid = new Color(midHex), low = new Color(lowHex);
    const color = skyGeometry.getAttribute("color");
    for (let i = 0; i < skyPosition.count; i++) {
      const h = skyPosition.getY(i) / 150;
      const c = h > 0.25 ? mid.clone().lerp(top, Math.min((h - 0.25) / 0.6, 1)) : low.clone().lerp(mid, Math.max(h / 0.25, 0));
      color.setXYZ(i, c.r, c.g, c.b);
    }
    color.needsUpdate = true;
  };
  scene.add(new Mesh(skyGeometry, new MeshBasicMaterial({ vertexColors: true, side: BackSide, fog: false })));

  const hemi = new HemisphereLight(0xffffff, 0x8fcf6a, 1.9);
  scene.add(hemi);
  const sun = new DirectionalLight(0xfff1d0, 2.6);
  sun.position.set(-18, 30, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const fill = new DirectionalLight(0xbfe6ff, 0.7);
  fill.position.set(20, 10, -15);
  scene.add(fill);

  // Ground: lawn, a ring road with lane markings, and concrete walkways.
  // A waterfront campus: turquoise water all round, a sandy edge, then the lawn.
  const ground = new Mesh(new PlaneGeometry(400, 400), mat(colors.water, { roughness: 0.25, metalness: 0.1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.35;
  scene.add(ground);
  scene.add(box(44, 0.5, 40, mat(colors.sand), 0, -0.27, 0));
  scene.add(box(41, 0.06, 37, mat(colors.lawnDark), 0, -0.01, 0));
  scene.add(box(34, 0.04, 30, mat(colors.lawn), 0, 0.01, 0));
  const asphalt = mat(colors.asphalt, { roughness: 0.9 }), lane = mat(colors.lane, { emissive: 0x555555 });
  const road = (x1: number, z1: number, x2: number, z2: number) => {
    scene.add(strip(new Vector3(x1, 0, z1), new Vector3(x2, 0, z2), 2.2, asphalt, 0.03));
    const from = new Vector3(x1, 0, z1), to = new Vector3(x2, 0, z2);
    const steps = Math.floor(from.distanceTo(to) / 1.2);
    for (let i = 0; i < steps; i++) {
      if (i % 2) continue;
      const a = from.clone().lerp(to, i / steps), b = from.clone().lerp(to, (i + 0.5) / steps);
      scene.add(strip(a, b, 0.08, lane, 0.06));
    }
  };
  road(-18, 16, 18, 16); road(-18, -16, 18, -16); road(-18, -16, -18, 16); road(18, -16, 18, 16);
  road(14, 16, 14, 4);

  const concrete = mat(colors.concrete, { roughness: 0.9 });
  const walk = (points: [number, number][], width = 1.1) => {
    for (let i = 1; i < points.length; i++) {
      const [x1, z1] = points[i - 1]!, [x2, z2] = points[i]!;
      scene.add(strip(new Vector3(x1, 0, z1), new Vector3(x2, 0, z2), width, concrete, 0.05));
      scene.add(cyl(width / 2, width / 2, 0.04, concrete, x2, 0.05, z2, 12));
    }
  };
  // Cross-campus walkways linking every building to the central plaza.
  walk([[-9, -4.6], [-4, -4.6], [0, -5.6]]);
  walk([[0, -5.6], [0, 4.2]]);
  walk([[9.5, -4], [7.2, -1.2], [7.2, 4.5], [2.2, 6.2]]);
  walk([[11, 4], [11, 8], [2.4, 7.4]]);

  // Central plaza with a fountain.
  scene.add(cyl(2.6, 2.6, 0.06, concrete, 0, 0.06, 6.5, 32));
  scene.add(cyl(1.2, 1.3, 0.35, mat(colors.curb), 0, 0.2, 6.5, 24));
  const water = cyl(1.05, 1.05, 0.05, mat(colors.water, { emissive: 0x1aa6c0, emissiveIntensity: 0.4, roughness: 0.1 }), 0, 0.38, 6.5, 24);
  scene.add(water);
  const jet = cyl(0.05, 0.12, 0.9, mat(0xcfeeff, { transparent: true, opacity: 0.7, emissive: 0x6fb8e8, emissiveIntensity: 0.5 }), 0, 0.8, 6.5, 8);
  scene.add(jet);

  // Parking lot between the Academy and the Studio.
  scene.add(box(4.4, 0.04, 3.6, asphalt, -2.6, 0.04, -1.6));
  const carColors = [colors.coral, 0xffffff, colors.sky, colors.gold, colors.mint, colors.pink, colors.purple];
  for (let i = 0; i < 6; i++) {
    if (i === 4) continue;
    const c = car(carColors[i % carColors.length]!);
    c.position.set(-4 + (i % 3) * 1.4, 0, i < 3 ? -2.6 : -0.6);
    if (i >= 3) c.rotation.y = Math.PI;
    scene.add(c);
  }
  for (let i = 0; i < 4; i++) scene.add(box(0.05, 0.02, 1.6, lane, -4.7 + i * 1.4, 0.07, -2.6));

  // Neat hedges along the front of the campus.
  const hedge = mat(colors.hedge);
  for (const [x, z, w] of [[-13, 12.5, 6], [8, 13.2, 5], [-13.5, -12, 5], [5.5, -12, 4]] as const) {
    scene.add(box(w, 0.5, 0.7, hedge, x, 0.25, z));
  }

  const skylineMaterials: MeshStandardMaterial[] = [];
  // A pastel city skyline across the bay, so the campus sits in a real city.
  const skyline = windowTexture();
  for (let i = 0; i < 46; i++) {
    const angle = (i / 46) * Math.PI * 2 + Math.random() * 0.08;
    const r = 78 + Math.random() * 16;
    const w = 4 + Math.random() * 5, h = 5 + Math.random() * 14, d = 4 + Math.random() * 5;
    const texture = skyline.clone();
    texture.repeat.set(w / 2, h / 2);
    texture.needsUpdate = true;
    const pastel = [0xd9ccff, 0xffd6e8, 0xc8f2ff, 0xfff0c2, 0xcff5e4][i % 5]!;
    const material = new MeshStandardMaterial({ color: pastel, emissive: 0xffffff, emissiveMap: texture, emissiveIntensity: 0.35, roughness: 0.6 });
    material.userData.day = pastel;
    skylineMaterials.push(material);
    scene.add(box(w, h, d, material, Math.cos(angle) * r, h / 2, Math.sin(angle) * r));
  }

  // Buildings, one per zone.
  const pickable: Object3D[] = [];
  const animations: ((t: number) => void)[] = [];
  const buildings = new Map<string, { building: Building; top: Vector3 }>();
  for (const zone of zones) {
    const lights = mat(colors.glassDark, { emissive: colors.window, emissiveIntensity: 0, metalness: 0.2, roughness: 0.15 });
    const building = builders[zone.landmark](lights);
    building.group.position.set(zone.at[0], 0, zone.at[1]);
    building.group.traverse(child => { child.userData.pick = { kind: "zone", zoneId: zone.id } satisfies MapPick; });
    scene.add(building.group);
    pickable.push(building.group);
    if (building.animate) animations.push(building.animate);
    buildings.set(zone.id, { building, top: new Vector3(zone.at[0], building.height + 0.8, zone.at[1]) });
  }

  // Orientation's levels: glowing pads along the main walkway from the campus gate to the Academy.
  const orientation = zones[0]!;
  const path = new CatmullRomCurve3([
    new Vector3(14, 0, 14.5), new Vector3(10, 0, 12.4), new Vector3(6, 0, 11), new Vector3(2, 0, 11.3),
    new Vector3(-2, 0, 10.6), new Vector3(-5.5, 0, 9.4), new Vector3(-8.5, 0, 8.2), new Vector3(-9.6, 0, 6.6),
    new Vector3(-8, 0, 5.4)
  ]);
  const pathPoints = path.getSpacedPoints(60);
  for (let i = 1; i < pathPoints.length; i++) scene.add(strip(pathPoints[i - 1]!, pathPoints[i]!, 1.4, concrete, 0.05));
  const padGeometry = new BoxGeometry(0.9, 0.08, 0.9);
  const pads = orientation.levels.map((lessonId, i) => {
    const p = path.getPointAt(orientation.levels.length === 1 ? 0 : 0.04 + (i / (orientation.levels.length - 1)) * 0.92);
    const pad = new Mesh(padGeometry, mat(colors.padLocked, { roughness: 0.4 }));
    pad.position.set(p.x, 0.1, p.z);
    pad.userData.pick = { kind: "level", lessonId } satisfies MapPick;
    scene.add(pad);
    pickable.push(pad);
    return { lessonId, pad, zone: orientation };
  });
  // Each pillar building has a short trail of pads leading up to its door.
  for (const zone of zones) {
    if (!zone.trail || zone.levels.length === 0) continue;
    const trail = new CatmullRomCurve3(zone.trail.map(([x, z]) => new Vector3(x, 0, z)));
    const points = trail.getSpacedPoints(24);
    for (let i = 1; i < points.length; i++) scene.add(strip(points[i - 1]!, points[i]!, 1.2, concrete, 0.05));
    zone.levels.forEach((lessonId, i) => {
      const p = trail.getPointAt(zone.levels.length === 1 ? 0.5 : i / (zone.levels.length - 1));
      const pad = new Mesh(padGeometry, mat(colors.padLocked, { roughness: 0.4 }));
      pad.position.set(p.x, 0.1, p.z);
      pad.userData.pick = { kind: "level", lessonId } satisfies MapPick;
      scene.add(pad);
      pickable.push(pad);
      pads.push({ lessonId, pad, zone });
    });
  }
  // Street lamps along the walkway, lit for the evening.
  const bulb = mat(0xfff1c8, { emissive: 0xfff1c8, emissiveIntensity: 0.3 });
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7, p = path.getPointAt(t), tangent = path.getTangentAt(t);
    const l = lamp(bulb);
    l.position.set(p.x - tangent.z * 1.1, 0, p.z + tangent.x * 1.1);
    l.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
    scene.add(l);
  }

  // Traffic: cars loop the ring road in two lanes, one each way, headlights on after dark.
  const tail = mat(0xff3b4f, { emissive: 0xff3b4f, emissiveIntensity: 0.6 });
  const lanes = [{ lane: ringLane(17.5, 15.5, 1.6), reverse: false }, { lane: ringLane(18.5, 16.5, 2), reverse: true }];
  const carSpot = new Vector3(), carHeading = new Vector3();
  lanes.forEach(({ lane, reverse }, l) => {
    const length = lane.getLength();
    for (let i = 0; i < 3; i++) {
      const c = car(carColors[(i * 2 + l * 3) % carColors.length]!);
      for (const side of [-0.24, 0.24]) {
        c.add(box(0.16, 0.08, 0.04, bulb, side, 0.26, 0.76));
        c.add(box(0.14, 0.07, 0.04, tail, side, 0.26, -0.76));
      }
      scene.add(c);
      const start = (i + l * 0.17) / 3, speed = 3.2 + i * 0.35;
      animations.push(t => {
        let u = (start + (t * speed) / length) % 1;
        if (reverse) u = 1 - u;
        lane.getPointAt(u, carSpot);
        lane.getTangentAt(u, carHeading);
        if (reverse) carHeading.negate();
        c.position.copy(carSpot);
        c.rotation.y = Math.atan2(carHeading.x, carHeading.z);
      });
    }
  });

  // People strolling the walkways, there and back, keeping to their right.
  const routes = [
    path,
    ...[
      [[-9, -4.6], [-4, -4.6], [0, -5.6], [0, 4.2]],
      [[9.5, -4], [7.2, -1.2], [7.2, 4.5], [2.2, 6.2]],
      [[11, 4], [11, 8], [2.4, 7.4]]
    ].map(points => new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)), false, "catmullrom", 0.1))
  ];
  const looks: Look[] = [
    { shirt: colors.coral, pants: 0x3d4a78, skin: 0xf2c6a0, hair: 0x3a2618 },
    { shirt: colors.mint, pants: 0x2f3550, skin: 0x8d5a3b, hair: 0x1c1410 },
    { shirt: colors.gold, pants: 0x5a6aa8, skin: 0xe8b48c, hair: 0xb86a2c, pack: colors.purple },
    { shirt: colors.sky, pants: 0x2b2b3a, skin: 0xc98e64, hair: 0x2a1a12 },
    { shirt: colors.pink, pants: 0x46507e, skin: 0xffd9b8, hair: 0xf0c050 },
    { shirt: 0xffffff, pants: 0x34405e, skin: 0x6e4129, hair: 0x14100c, pack: colors.coral },
    { shirt: colors.purple, pants: 0x2f3550, skin: 0xf2c6a0, hair: 0x5a3a22 }
  ];
  const step = new Vector3(), facing = new Vector3();
  looks.forEach((look, i) => {
    const route = routes[i % routes.length]!;
    const length = route.getLength(), speed = 0.9 + (i % 3) * 0.15, phase = i * 0.37;
    const walker = figure(look);
    walker.group.scale.setScalar(0.85);
    scene.add(walker.group);
    animations.push(t => {
      const s = (phase * 2 + (t * speed) / length) % 2;
      const forward = s < 1;
      const u = forward ? s : 2 - s;
      route.getPointAt(u, step);
      route.getTangentAt(u, facing);
      if (!forward) facing.negate();
      // Keep right: step sideways off the centre line so people pass each other (and the pads).
      walker.group.position.set(step.x - facing.z * 0.5, Math.abs(Math.sin(t * speed * 7)) * 0.04, step.z + facing.x * 0.5);
      walker.group.rotation.y = Math.atan2(facing.x, facing.z);
      stride(walker, t * speed * 7, t ? 1 : 0);
    });
  });

  // The player: a student in a lavender hoodie with a gold backpack, standing on the next level.
  const player = figure({ shirt: 0xb9a4ff, pants: 0x3d4a78, skin: 0xf2c6a0, hair: 0x3a2618, pack: colors.gold });
  player.group.scale.setScalar(1.25);
  scene.add(player.group);
  pickable.push(player.group);
  let playerPlaced = false, playerWalking = 0;

  // Where the camera looks when a zone is focused: the middle of its pads (and its building, for pillars).
  const zoneCentre = (zoneId: string) => {
    const zone = zones.find(item => item.id === zoneId)!;
    const own = pads.filter(item => item.zone === zone).map(item => item.pad.position);
    if (zone !== orientation) own.push(new Vector3(zone.at[0], 0, zone.at[1]));
    return own.reduce((sum, point) => sum.add(point), new Vector3()).divideScalar(Math.max(own.length, 1));
  };

  const marker = new Mesh(new OctahedronGeometry(0.3, 0), mat(colors.marker, { emissive: colors.marker, emissiveIntensity: 0.7 }));
  const halo = new Mesh(new RingGeometry(0.7, 0.88, 32), mat(colors.accent, { emissive: colors.accent, emissiveIntensity: 1.2, transparent: true, opacity: 0.95 }));
  halo.rotation.x = -Math.PI / 2;
  const glow = new PointLight(colors.accent, 3, 4);
  scene.add(marker, halo, glow);

  // Soft sun shadows: everything casts, flat ground pieces only receive.
  scene.traverse(child => {
    if (!(child instanceof Mesh) || child.material instanceof MeshBasicMaterial) return;
    const box3 = (child.geometry as BufferGeometry);
    box3.computeBoundingBox();
    const size = box3.boundingBox!.getSize(new Vector3());
    child.receiveShadow = true;
    child.castShadow = size.y > 0.15 && child !== ground;
  });

  // ---- state ----
  let reducedMotion = initialMotion;
  let current: { pad: Mesh; lessonId: string } | null = null;
  let night = false;
  let journey = initial;
  let focused: string | undefined;

  function setJourney(next: Journey) {
    journey = next;
    const upcoming = spotlight(journey, focused);
    current = null;
    for (const { lessonId, pad, zone } of pads) {
      const state = levelState(journey, zone, lessonId);
      const material = pad.material as MeshStandardMaterial;
      material.color.set(state === "cleared" ? colors.padDone : state === "open" ? colors.padOpen : colors.padLocked);
      material.emissive.set(state === "cleared" ? 0x7a4a00 : state === "open" ? 0x55ffd0 : 0x000000);
      material.emissiveIntensity = state === "open" ? 0.5 : 1;
      if (upcoming?.lessonId === lessonId) current = { pad, lessonId };
    }
    marker.visible = halo.visible = glow.visible = !!current;
    player.group.visible = !!current || playerPlaced;
    // Clicking the player opens the level they are standing on.
    const pick: MapPick | null = current ? { kind: "level", lessonId: current.lessonId } : null;
    player.group.traverse(child => { child.userData.pick = pick; });
    // Open and cleared buildings have their lights on; buildings still to come stay dark.
    for (const zone of zones) {
      const state = zoneState(journey, zone);
      const { lights } = buildings.get(zone.id)!.building;
      const on = state === "open" || state === "cleared";
      // By day lit windows are bright sky-blue glass; by night they glow warm yellow.
      lights.color.set(on ? (night ? 0x3a3550 : colors.glass) : (night ? 0x242a40 : colors.glassDark));
      lights.emissive.set(night ? 0xffd27a : colors.window);
      lights.emissiveIntensity = on ? (night ? 1.5 : 0.55) : 0;
    }
  }
  setJourney(initial);

  function setTheme(theme: "light" | "dark") {
    night = theme === "dark";
    if (night) paintSky(0x0b1030, 0x2b2668, 0x6a4a9a); else paintSky(0x2f9cff, 0x7fd0ff, 0xe6f8ff);
    (scene.background as Color).set(night ? 0x141433 : 0x8fd6ff);
    fog.color.set(night ? 0x2b2668 : 0xc9eeff);
    hemi.color.set(night ? 0x8a9cff : 0xffffff);
    hemi.groundColor.set(night ? 0x1d2a3a : 0x8fcf6a);
    hemi.intensity = night ? 0.6 : 1.9;
    sun.color.set(night ? 0xa9bcff : 0xfff1d0); // moonlight at night
    sun.intensity = night ? 0.7 : 2.6;
    fill.intensity = night ? 0.25 : 0.7;
    bulb.emissiveIntensity = night ? 3 : 0.3;
    for (const material of skylineMaterials) {
      material.color.set(night ? 0x2a2f58 : material.userData.day as number);
      material.emissiveIntensity = night ? 1.1 : 0.35;
    }
    setJourney(journey);
  }

  // ---- camera: a small orbit controller (drag to turn, wheel or pinch to zoom) ----
  const target = new Vector3(0, 1, 2);
  const goal = target.clone();
  let theta = 0.35, phi = 0.95, radius = 38, goalRadius = 38;
  let idle = 0;
  let viewOffset = [0, 0, 0, 0];
  const pointers = new Map<number, { x: number; y: number }>();
  let downAt: { x: number; y: number } | null = null;
  let pinch = 0;
  const minR = 14, maxR = 60;

  const raycaster = new Raycaster();
  const hit = (event: PointerEvent): MapPick | null => {
    const rect = canvas.getBoundingClientRect();
    const ndc = new Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const first = raycaster.intersectObjects(pickable, true)[0];
    return (first?.object.userData.pick as MapPick | undefined) ?? null;
  };

  const onDown = (event: PointerEvent) => {
    canvas.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    downAt = { x: event.clientX, y: event.clientY };
    idle = 0;
  };
  const onMove = (event: PointerEvent) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) {
      canvas.style.cursor = hit(event) ? "pointer" : "grab";
      return;
    }
    if (pointers.size === 2) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const [a, b] = [...pointers.values()];
      const distance = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      if (pinch) goalRadius = Math.min(maxR, Math.max(minR, goalRadius * (pinch / distance)));
      pinch = distance;
      return;
    }
    theta -= (event.clientX - previous.x) * 0.005;
    phi = Math.min(1.25, Math.max(0.45, phi - (event.clientY - previous.y) * 0.004));
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    idle = 0;
  };
  const onUp = (event: PointerEvent) => {
    pointers.delete(event.pointerId);
    if (pointers.size < 2) pinch = 0;
    if (downAt && Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) < 6) {
      const picked = hit(event);
      if (picked) map.onPick(picked);
    }
    downAt = null;
  };
  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    goalRadius = Math.min(maxR, Math.max(minR, goalRadius + event.deltaY * 0.03));
    idle = 0;
  };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.style.touchAction = "none";

  const project = new Vector3();
  const labelFor = (id: string, point: Vector3): MapLabel => {
    project.copy(point).project(camera);
    const rect = canvas.getBoundingClientRect();
    return { id, x: (project.x * 0.5 + 0.5) * rect.width, y: (-project.y * 0.5 + 0.5) * rect.height, visible: project.z < 1 };
  };

  const map: CampusMap = {
    scene,
    onPick: () => {},
    onLabels: () => {},
    setJourney,
    setReducedMotion(value) { reducedMotion = value; },
    setTheme,
    focusZone(zoneId) {
      const zone = zones.find(item => item.id === zoneId);
      if (!zone) return;
      focused = zone.id;
      setJourney(journey);
      const centre = zoneCentre(zone.id);
      goal.set(centre.x * 0.7, 1, centre.z * 0.7);
      // A portrait screen sees less of the campus side to side, so pull back further.
      goalRadius = canvas.clientWidth < canvas.clientHeight ? 46 : 32;
      idle = 0;
    },
    moveView(action) {
      idle = 0;
      if (action === "in" || action === "out") {
        goalRadius = Math.min(maxR, Math.max(minR, goalRadius + (action === "in" ? -3 : 3)));
        return;
      }
      if (action === "home") {
        goal.set(0, 1, 2);
        goalRadius = 38;
        return;
      }
      // Pan across the ground relative to where the camera is looking, staying over the campus.
      const step = 1.5;
      const ahead = action === "up" ? step : action === "down" ? -step : 0;
      const side = action === "right" ? step : action === "left" ? -step : 0;
      goal.x = Math.min(22, Math.max(-22, goal.x - Math.sin(theta) * ahead + Math.cos(theta) * side));
      goal.z = Math.min(20, Math.max(-20, goal.z - Math.cos(theta) * ahead - Math.sin(theta) * side));
    },
    update(dt, elapsed, cam) {
      idle += dt;
      // Keep the campus in the space the HTML panels leave free: right panel on wide screens,
      // bottom sheet on narrow ones. A view offset shifts the picture without moving the camera.
      const width = canvas.clientWidth, height = canvas.clientHeight;
      const offset = width > 820 ? [Math.min(196, width * 0.2), 0] : [0, height * 0.22];
      if (width && height && (offset[0] !== viewOffset[0] || offset[1] !== viewOffset[1] || width !== viewOffset[2] || height !== viewOffset[3])) {
        viewOffset = [offset[0]!, offset[1]!, width, height];
        cam.setViewOffset(width, height, offset[0]!, offset[1]!, width, height);
      }
      // Drift slowly around the campus when nobody is touching it, unless motion is reduced.
      if (!reducedMotion && idle > 6 && pointers.size === 0) theta += dt * 0.035;
      const ease = reducedMotion ? 1 : 1 - Math.pow(0.02, dt);
      target.lerp(goal, ease);
      radius += (goalRadius - radius) * ease;
      cam.position.set(
        target.x + radius * Math.sin(phi) * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      cam.lookAt(target);

      const t = reducedMotion ? 0 : elapsed;
      for (const animate of animations) animate(t);
      jet.scale.y = 1 + Math.sin(t * 5) * 0.15;
      if (current) {
        const p = current.pad.position;
        // The player walks to the next level's pad; a long way (another building) is a quick hop.
        const pos = player.group.position;
        const away = Math.hypot(p.x - pos.x, p.z - pos.z);
        if (!playerPlaced || reducedMotion || away > 7) {
          pos.set(p.x, 0.14, p.z);
          playerPlaced = true;
        } else if (away > 0.02) {
          const move = Math.min(away, dt * 2.4);
          player.group.rotation.y = Math.atan2(p.x - pos.x, p.z - pos.z);
          pos.x += ((p.x - pos.x) / away) * move;
          pos.z += ((p.z - pos.z) / away) * move;
        }
        playerWalking = away > 0.02 && !reducedMotion ? Math.min(playerWalking + dt * 4, 1) : Math.max(playerWalking - dt * 4, 0);
        stride(player, elapsed * 8, playerWalking);
        if (playerWalking === 0) {
          // Standing on the pad: turn to face the camera with a small happy bounce.
          let turn = theta - player.group.rotation.y;
          turn = Math.atan2(Math.sin(turn), Math.cos(turn));
          player.group.rotation.y += turn * (reducedMotion ? 1 : Math.min(dt * 5, 1));
          pos.y = 0.14 + Math.abs(Math.sin(t * 2.2)) * 0.06;
          player.arms[1].rotation.z = reducedMotion ? 0 : 0.25 + Math.sin(t * 2.2) * 0.15;
        } else {
          pos.y = 0.14;
          player.arms[1].rotation.z = 0;
        }
        marker.position.set(p.x, 2.25 + Math.sin(t * 3) * 0.15, p.z);
        marker.rotation.y = t * 1.5;
        halo.position.set(p.x, 0.16, p.z);
        halo.scale.setScalar(1 + (Math.sin(t * 3) + 1) * 0.1);
        glow.position.set(p.x, 0.8, p.z);
      }

      const labels = zones.map(zone => labelFor(`zone:${zone.id}`, buildings.get(zone.id)!.top));
      labels.push(current ? labelFor("play", marker.position.clone().setY(2.9)) : { id: "play", x: 0, y: 0, visible: false });
      map.onLabels(labels);
    },
    dispose() {
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      scene.traverse(child => {
        if (child instanceof Mesh) {
          (child.geometry as BufferGeometry).dispose();
          const material = child.material;
          (Array.isArray(material) ? material : [material]).forEach(m => { m.map?.dispose?.(); m.emissiveMap?.dispose?.(); m.dispose(); });
        }
      });
    }
  };
  return map;
}
