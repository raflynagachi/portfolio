import portraitUrl from "./images/portrait.webp?no-inline";

// The only place that knows how pictures are resized and encoded.
// Drop a PNG or JPG into ./images and look it up by its path, e.g. imageFor("projects/laracamp").
const files = import.meta.glob("./images/**/*.{png,jpg}", {
  eager: true,
  import: "default",
  query: { w: "480;960;1440", format: "webp", quality: "78", withoutEnlargement: "", as: "img" },
});

/** Returns { src, srcset, w, h }; throws when the picture does not exist. */
export function imageFor(name) {
  const image = files[`./images/${name}.png`] ?? files[`./images/${name}.jpg`];
  if (!image) throw new Error(`No image at src/content/images/${name}.png or .jpg`);
  return image;
}

// The pixel-art avatar: one image pixel per drawn pixel, on a transparent ground.
// Show it with `image-rendering: pixelated`; it stays sharp at any size and weighs half a kilobyte.
export const portrait = { src: portraitUrl, w: 31, h: 38 };
