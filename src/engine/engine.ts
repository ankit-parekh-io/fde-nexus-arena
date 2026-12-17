import { PerspectiveCamera, Scene } from "three/webgpu";
import { createRenderer } from "./renderer.ts";

export type SceneModule = {
  scene: Scene;
  update?: (dt: number, elapsed: number, camera: PerspectiveCamera) => void;
  dispose?: () => void;
};

// Owns the frame: one renderer, one camera, one active scene module at a time.
export class Engine {
  readonly camera = new PerspectiveCamera(60, 1, 0.1, 200);
  private active: SceneModule | null = null;
  private elapsed = 0;
  private last = 0;
  private resizeObserver: ResizeObserver;
  private running = false;
  private wanted = true;

  private constructor(private readonly canvas: HTMLCanvasElement, private readonly renderer: Awaited<ReturnType<typeof createRenderer>>) {
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
    document.addEventListener("visibilitychange", this.sync);
    this.sync();
  }

  /** Stops the frame loop while something covers the campus; a hidden tab stops it too. */
  setPaused(paused: boolean) {
    this.wanted = !paused;
    this.sync();
  }

  private sync = () => {
    const run = this.wanted && !document.hidden;
    if (run === this.running) return;
    this.running = run;
    this.last = 0;
    this.renderer.setAnimationLoop(run ? time => this.frame(time) : null);
  };

  static async start(canvas: HTMLCanvasElement) {
    return new Engine(canvas, await createRenderer(canvas));
  }

  get backend() {
    return (this.renderer.backend as { isWebGPUBackend?: boolean }).isWebGPUBackend ? "WebGPU" : "WebGL 2";
  }

  setScene(next: SceneModule) {
    this.active?.dispose?.();
    this.active = next;
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    if (!width || !height) return;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    // Resizing clears the canvas, so a paused campus draws one still frame to stay visible.
    if (!this.running && this.active) this.renderer.render(this.active.scene, this.camera);
  }

  private frame(time: number) {
    const dt = Math.min((time - (this.last || time)) / 1000, 0.1);
    this.last = time;
    this.elapsed += dt;
    if (!this.active) return;
    this.active.update?.(dt, this.elapsed, this.camera);
    this.renderer.render(this.active.scene, this.camera);
  }

  dispose() {
    this.renderer.setAnimationLoop(null);
    document.removeEventListener("visibilitychange", this.sync);
    this.resizeObserver.disconnect();
    this.active?.dispose?.();
    this.renderer.dispose();
  }
}
