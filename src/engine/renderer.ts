// WebGPU renderer, which falls back to its WebGL 2 backend on browsers without WebGPU.
import { WebGPURenderer } from "three/webgpu";

export function supportsWebGL2() {
  const context = document.createElement("canvas").getContext("webgl2");
  if (!context) return false;
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

export async function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new WebGPURenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  await renderer.init();
  return renderer;
}
