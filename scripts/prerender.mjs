// Runs after both Vite builds: writes one static HTML file per route into build/.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const outDir = path.resolve("build");
const serverDir = path.resolve("node_modules/.prerender");

const { pages, renderPage } = await import(
  pathToFileURL(path.join(serverDir, "entry-server.js")).href
);
const template = await readFile(path.join(outDir, "index.html"), "utf8");

for (const { url, file } of pages) {
  const { head, html } = renderPage(url);
  const target = path.join(outDir, file);
  await mkdir(path.dirname(target), { recursive: true });
  // Replacer functions: page text may contain "$&"-style patterns.
  await writeFile(
    target,
    template.replace("<!--head-->", () => head).replace("<!--app-->", () => html),
  );
  console.log(`prerendered ${url} -> build/${file}`);
}

await rm(serverDir, { recursive: true });
