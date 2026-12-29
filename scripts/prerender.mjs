// Runs after both Vite builds: writes one static HTML file per page, the blog posts' share pictures, the sitemap, the RSS feed and llms.txt into build/.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { postImage } from "./post-image.mjs";

const outDir = path.resolve("build");
const serverDir = path.resolve("node_modules/.prerender");

const { files, postImages, renderDocument, renderFeed, renderLlmsTxt, renderSitemap } = await import(
  pathToFileURL(path.join(serverDir, "entry-server.js")).href
);
const template = await readFile(path.join(outDir, "index.html"), "utf8");

for (const { url, file } of files) {
  const target = path.join(outDir, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, renderDocument(template, url));
  console.log(`prerendered ${url} -> build/${file}`);
}
for (const { file, title, name } of postImages) await writeFile(path.join(outDir, file), postImage(title, name));
await writeFile(path.join(outDir, "sitemap.xml"), renderSitemap());
await writeFile(path.join(outDir, "feed.xml"), renderFeed());
await writeFile(path.join(outDir, "llms.txt"), renderLlmsTxt());

// Only the pages use the pictures, so the server build is the one that produces them.
await cp(path.join(serverDir, "assets"), path.join(outDir, "assets"), { recursive: true });
await rm(serverDir, { recursive: true });
