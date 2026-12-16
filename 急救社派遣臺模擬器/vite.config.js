// @ts-check
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  server: {
    host: "0.0.0.0",
    port: 3000,
    hmr: false
  },
  build: {
    outDir: "dist",
    emptyOutDir: true
  }
});
