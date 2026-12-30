import { imagetools } from "vite-imagetools";
import { defineConfig } from "vitest/config";

// The dev server renders pages the way the build does, and reloads when their code changes.
const renderPages = {
  name: "render-pages",
  apply: "serve",
  transformIndexHtml: {
    order: "pre",
    async handler(html, { server, originalUrl }) {
      const { renderDocument } = await server.ssrLoadModule("/src/entry-server.jsx");
      return renderDocument(html, originalUrl);
    },
  },
  hotUpdate({ file, server }) {
    if (/\/src\/.*\.(jsx?|md)$/.test(file)) server.ws.send({ type: "full-reload" });
  },
};

// The Go functions, when `npm run dev:api` runs. Without them the pages hide what needs them.
const proxy = { "/api": "http://localhost:3001" };

export default defineConfig(({ command }) => ({
  server: { proxy },
  preview: { proxy },
  plugins: [renderPages, imagetools()],
  build: { outDir: "build", ssrEmitAssets: true },
  // The build bundles React; the dev server must load it as a normal package.
  ssr: { noExternal: command === "build" ? true : [] },
  test: { environment: "jsdom", testTimeout: 30_000 },
}));
