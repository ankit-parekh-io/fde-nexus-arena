import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    // three/webgpu is one large module by design; it loads after the title overlay.
    chunkSizeWarningLimit: 900
  }
});
