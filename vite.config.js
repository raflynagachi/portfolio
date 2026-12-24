import react from "@vitejs/plugin-react";
import { imagetools } from "vite-imagetools";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), imagetools()],
  build: { outDir: "build" },
  ssr: { noExternal: true },
  test: { environment: "jsdom", testTimeout: 30_000 },
});
