import { marked } from "marked";

// One Markdown file per post. The file name is the address: posts/my-post.md opens at /blog/my-post.
const files = import.meta.glob("./posts/*.md", { eager: true, query: "?raw", import: "default" });

/** Splits "---" delimited `key: value` lines from the Markdown below them. */
export function readPost(source, name) {
  const [, head, body] = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/) ?? [];
  if (!head) throw new Error(`${name} must start with a "---" block`);
  const fields = Object.fromEntries(
    head.split(/\r?\n/).map((line) => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    }),
  );
  for (const field of ["title", "description", "date"])
    if (!fields[field]) throw new Error(`${name} has no ${field}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.date)) throw new Error(`${name} needs a date like 2027-01-31`);
  const tags = (fields.tags ?? "").split(",").map((tag) => tag.trim()).filter(Boolean);
  // Pictures wait until they are nearly on screen.
  const html = marked.parse(body).replaceAll("<img ", '<img loading="lazy" decoding="async" ');
  // Counts the words people see, at 200 a minute.
  const words = html.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
  return { ...fields, tags, draft: fields.draft === "true", html, minutes: Math.ceil(words / 200) };
}

// Newest first. Drafts show up in the dev server only.
export const posts = Object.entries(files)
  .map(([file, source]) => {
    const [, slug] = file.match(/posts\/(.+)\.md$/);
    return { slug, ...readPost(source, file) };
  })
  .filter(({ draft }) => import.meta.env.DEV || !draft)
  .sort((a, b) => b.date.localeCompare(a.date));
