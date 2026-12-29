// Draws the picture shown when a blog post is shared: its title on a flat pastel, with the portrait and name below.
// A renderer in WebAssembly, because the native one can't load the font from node_modules.
import { readFile } from "node:fs/promises";
import { initWasm, Resvg } from "@resvg/resvg-wasm";

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 80;
const SIZES = [88, 76, 64, 52];
const LINE_HEIGHT = 1.12;
// The title ends above this, and the portrait starts below it.
const TITLE_END = 390;
const PORTRAIT = 128;

await initWasm(await readFile("node_modules/@resvg/resvg-wasm/index_bg.wasm"));

// The font comes with the project, so a picture looks the same on every machine.
const fontBuffers = [await readFile("node_modules/@fontsource/geist/files/geist-latin-600-normal.woff2")];
const portrait = (await readFile("public/icon.png")).toString("base64");

const escapeXml = (text) => text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

const draw = (content) =>
  new Resvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" font-family="Geist" font-weight="600" fill="#20242b">${content}</svg>`,
    { font: { fontBuffers, defaultFontFamily: "Geist" } },
  );

const line = (text, x, y, size) =>
  `<text x="${x}" y="${y}" font-size="${size}" letter-spacing="${-size * 0.03}">${escapeXml(text)}</text>`;

const widthOf = (text, size) => draw(line(text, 0, size, size)).getBBox()?.width ?? 0;

function wrap(text, size) {
  const lines = [];
  for (const word of text.split(/\s+/)) {
    const longer = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && widthOf(longer, size) <= WIDTH - 2 * MARGIN) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  return lines;
}

/** Returns a PNG. A long title gets smaller letters. */
export function postImage(title, name) {
  let size, lines;
  for (size of SIZES) {
    lines = wrap(title, size);
    if (MARGIN + lines.length * size * LINE_HEIGHT <= TITLE_END) break;
  }
  const top = HEIGHT - MARGIN - PORTRAIT;
  return draw(
    [
      `<rect width="${WIDTH}" height="${HEIGHT}" fill="#dfecfb"/>`,
      ...lines.map((text, index) => line(text, MARGIN, MARGIN + size * (0.8 + index * LINE_HEIGHT), size)),
      `<clipPath id="corners"><rect x="${MARGIN}" y="${top}" width="${PORTRAIT}" height="${PORTRAIT}" rx="16"/></clipPath>`,
      `<image clip-path="url(#corners)" x="${MARGIN}" y="${top}" width="${PORTRAIT}" height="${PORTRAIT}" href="data:image/png;base64,${portrait}"/>`,
      line(name, MARGIN + PORTRAIT + 28, top + PORTRAIT / 2 + 13, 36),
    ].join(""),
  )
    .render()
    .asPng();
}
