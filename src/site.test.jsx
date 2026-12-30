import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import App from "./App.jsx";
import { certifications } from "./content/certifications.js";
import { experience } from "./content/experience.js";
import { imageFor } from "./content/images.js";
import { posts, readPost } from "./content/posts.js";
import { projects } from "./content/projects.js";
import { queue, start, step } from "./dragon.js";
import { files, postImages, renderDocument, renderFeed, renderLlmsTxt, renderSitemap } from "./entry-server.jsx";
import { pages, routes } from "./routes.js";
import { start as startForm } from "./say-hi.js";
import { start as startThumbsUp } from "./thumbs-up.js";

afterEach(cleanup);

const visit = (url) => render(<App url={url} />);
const hrefs = () => screen.getAllByRole("link").map((link) => link.getAttribute("href"));
const template = '<html lang="en"><head><!--head--></head><body><!--app--></body></html>';

test("the public addresses stay the same", () => {
  expect(pages.map(({ path }) => path)).toEqual(["/", "/about", "/project", "/blog", "/say-hi"]);
});

test.each(routes)("$path has one h1, is reachable and has all its text", ({ path, post }) => {
  visit(path);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  if (!post) expect(hrefs()).toContain(path);
  expect(document.body.innerHTML).not.toContain("undefined");
  for (const element of document.querySelectorAll("h1, h2, h3, p, dt, dd, mark, button.button, nav a"))
    expect(element.textContent.trim()).not.toBe("");
});

test("the navigation marks where you are", () => {
  visit("/about");
  expect(document.querySelector("nav [aria-current]").getAttribute("href")).toBe("/about");
  cleanup();
  visit("/blog/example-post");
  expect(document.querySelector("nav [aria-current]").getAttribute("href")).toBe("/blog");
});

test("the project page links to every place a project can be seen, or says how far a project is", () => {
  visit("/project");
  const urls = projects.flatMap(({ repo, preview, link }) => [repo, preview, link?.url].filter(Boolean));
  expect(hrefs()).toEqual(expect.arrayContaining(urls));
  for (const { title, repo, preview, link, post, status } of projects) {
    if (post) expect(routes.map(({ path }) => path)).toContain(`/blog/${post}`);
    if (repo || preview || link) continue;
    expect(status, title).toBeTruthy();
    expect(document.body.textContent).toContain(status);
  }
});

test("the about page shows every certificate", () => {
  visit("/about");
  const text = document.body.textContent;
  for (const { title } of certifications) expect(text).toContain(title);
});

test("the about page shows every job", () => {
  visit("/about");
  const text = document.body.textContent;
  for (const { company } of experience) expect(text).toContain(company);
});

test("an unknown path shows the not-found page", () => {
  visit("/nope");
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/not found/i);
});

test("a missing image fails loudly instead of rendering a broken picture", () => {
  expect(() => imageFor("projects/nope")).toThrow(/No image/);
});

test("every page prerenders to its own file with its own head", () => {
  expect(new Set(files.map(({ file }) => file)).size).toBe(routes.length + 1);
  for (const { path, title } of routes) {
    const doc = new DOMParser().parseFromString(renderDocument(template, path), "text/html");
    expect(doc.title).toBe(title);
    expect(doc.querySelector("h1")).not.toBeNull();
  }
  expect(renderDocument(template, "/404")).toContain("noindex");
});

test("the sitemap and llms.txt list every page", () => {
  for (const { path } of routes) {
    expect(renderSitemap()).toContain(`https://raflynagachi.id${path}</loc>`);
    expect(renderLlmsTxt()).toContain(`https://raflynagachi.id${path})`);
  }
  expect(renderLlmsTxt()).not.toMatch(/undefined|\[object/);
});

test.each(routes)("$path tells search engines who Naga is, with no dangling references", ({ path }) => {
  const doc = new DOMParser().parseFromString(renderDocument(template, path), "text/html");
  const json = doc.querySelector('script[type="application/ld+json"]').textContent;
  const { "@graph": graph } = JSON.parse(json);
  expect(graph.find((item) => item["@type"] === "Person").alternateName).toContain("Naga");
  const ids = graph.map((item) => item["@id"]);
  for (const [, id] of json.matchAll(/\{"@id":"([^"]+)"\}/g)) expect(ids).toContain(id);
});

test("the home page shows the latest two finished posts", () => {
  visit("/");
  const latest = posts.filter(({ draft }) => !draft).slice(0, 2).map(({ slug }) => `/blog/${slug}`);
  expect(hrefs().filter((href) => latest.includes(href))).toEqual(expect.arrayContaining(latest));
});

test("each post has its own picture for sharing, and other pages use the site's", () => {
  const imageOf = (path) => renderDocument(template, path).match(/property="og:image" content="([^"]+)"/)[1];
  for (const { slug } of posts) expect(imageOf(`/blog/${slug}`)).toMatch(new RegExp(`/blog/${slug}\\.png$`));
  expect(postImages.map(({ file }) => file)).toEqual(posts.map(({ slug }) => `blog/${slug}.png`));
  expect(imageOf("/")).toMatch(/\/website\.png$/);
});

test("the blog lists every post, and each post opens", () => {
  visit("/blog");
  for (const { slug } of posts) {
    expect(hrefs()).toContain(`/blog/${slug}`);
    expect(renderDocument(template, `/blog/${slug}`)).toContain('"BlogPosting"');
  }
});

test("the RSS feed holds every whole post, with full addresses, and pages point to it", () => {
  const feed = new DOMParser().parseFromString(renderFeed(), "text/xml");
  expect(feed.querySelector("parsererror")).toBeNull();
  const items = [...feed.querySelectorAll("item")];
  expect(items.map((item) => item.querySelector("title").textContent)).toEqual(posts.map(({ title }) => title));
  for (const item of items) {
    expect(item.querySelector("pubDate").textContent).toMatch(/^\w{3}, \d{2} \w{3} \d{4} 00:00:00 GMT$/);
    const content = item.getElementsByTagName("content:encoded")[0].textContent;
    expect(content).toContain("<p>");
    expect(content).not.toMatch(/ (src|href)="[/#]/);
  }
  expect(renderDocument(template, "/")).toMatch(/type="application\/rss\+xml"[^>]+\/feed\.xml"/);
  visit("/blog");
  expect(hrefs()).toContain("/feed.xml");
});

test("a post shows its tags, and works without any", () => {
  const post = "---\ntitle: a\ndescription: b\ndate: 2027-01-31\n";
  expect(readPost(`${post}tags: Go, Databases,\n---\nhi`, "a.md").tags).toEqual(["Go", "Databases"]);
  expect(readPost(`${post}---\nhi`, "a.md").tags).toEqual([]);
  const { slug, tags } = posts.find((each) => each.tags.length);
  visit(`/blog/${slug}`);
  expect([...document.querySelectorAll(".tags li")].map((tag) => tag.textContent)).toEqual(tags);
  expect(renderDocument(template, `/blog/${slug}`)).toContain('"keywords"');
});

test("a post shows its reading time and, when it has one, a TL;DR", () => {
  const head = "---\ntitle: a\ndescription: b\ndate: 2027-01-31\n---\n";
  expect(readPost(`${head}hi`, "a.md").minutes).toBe(1);
  expect(readPost(head + "word ".repeat(201), "a.md").minutes).toBe(2);
  const { slug, tldr, minutes } = posts.find((post) => post.tldr);
  visit(`/blog/${slug}`);
  expect(document.querySelector(".tldr p").textContent).toBe(tldr);
  expect(document.querySelector("header.intro").textContent).toContain(`${minutes} min read`);
});

test("pictures in a post load when they are needed", () => {
  const { html } = readPost("---\ntitle: a\ndescription: b\ndate: 2027-01-31\n---\n![x](/x.jpg)", "a.md");
  expect(html).toContain('<img loading="lazy"');
});

test("a post can be shared", () => {
  const { slug, title } = posts[0];
  visit(`/blog/${slug}`);
  const copy = document.querySelector("[data-copy]").dataset.copy;
  expect(copy).toMatch(new RegExp(`^https://.+/blog/${slug}$`));
  const shared = hrefs().filter((href) => href.includes(encodeURIComponent(copy)));
  expect(shared).toHaveLength(2);
  expect(new URL(shared[1]).searchParams.get("text")).toBe(`${title} ${copy}`);
});

test("a post with a missing title or a bad date stops the build", () => {
  expect(() => readPost("no header", "a.md")).toThrow(/---/);
  expect(() => readPost("---\ndate: 2027-01-31\n---\nhi", "a.md")).toThrow(/no title/);
  expect(() => readPost("---\ntitle: a: b\ndescription: c\ndate: soon\n---\nhi", "a.md")).toThrow(/date/);
});

test("the dragon grows when it eats, wraps at the edge, never turns back and stops at its tail", () => {
  let state = start();
  const length = state.body.length;
  for (let i = 0; i < 3; i++) state = step(state, "right", () => 0);
  expect([state.eaten, state.body.length]).toEqual([1, length + 1]);
  expect(step(state, "left").heading).toBe("right");
  for (let i = 0; i < 4; i++) state = step(state, "right");
  expect(state.body[0]).toEqual([0, 4]);
  state = step(step(step(state, "down"), "left"), "up");
  expect(state.over).toBe(true);
});

test("a repeated or backwards key does not use up one of the dragon's two queued turns", () => {
  let turns = queue([], "right", "right");
  turns = queue(turns, "right", "left");
  expect(turns).toEqual([]);
  turns = queue(queue(queue(turns, "right", "down"), "right", "down"), "right", "left");
  expect(turns).toEqual(["down", "left"]);
  expect(queue(turns, "right", "up")).toEqual(["down", "left"]);
});

test("every project and post has its own thumbs up", () => {
  const subjects = () => [...document.querySelectorAll("[data-thumbs-up]")].map((button) => button.dataset.thumbsUp);
  visit("/project");
  expect(subjects()).toEqual(projects.map(({ id }) => `project/${id}`));
  expect(new Set(subjects()).size).toBe(projects.length);
  for (const { slug } of posts) {
    cleanup();
    visit(`/blog/${slug}`);
    expect(subjects()).toEqual([`post/${slug}`]);
  }
  // The shape the server accepts.
  for (const { slug } of posts) expect(slug).toMatch(/^[a-z0-9-]{1,100}$/);
  for (const { id } of projects) expect(id).toMatch(/^[a-z0-9-]{1,100}$/);
});

test("a thumbs up can be given, is remembered, can be taken back, and says when it fails", async () => {
  const store = {};
  const sent = [];
  let ok = true;
  const fetch = async (url, options) => {
    if (options) sent.push(JSON.parse(options.body));
    return { ok, json: async () => (options ? { count: 12 } : { counts: {} }) };
  };
  const open = async () => {
    cleanup();
    visit(`/blog/${posts[0].slug}`);
    const button = document.querySelector("[data-thumbs-up]");
    await startThumbsUp([button], { fetch, storage: () => store });
    return button;
  };
  const click = async (button) => {
    button.click();
    await new Promise((resolve) => setTimeout(resolve));
  };

  let button = await open();
  expect(button.textContent).toContain("Liked it?");
  await click(button);
  expect(button.textContent).toMatch(/^Thanks!.*12$/);

  button = await open();
  expect(button.getAttribute("aria-pressed")).toBe("true");
  await click(button);
  expect(button.getAttribute("aria-pressed")).toBe("false");
  expect(sent.map(({ given }) => given)).toEqual([true, false]);
  expect(sent[0].visitor).toBe(sent[1].visitor);

  ok = false;
  await click(button);
  expect(button.textContent).toContain("That didn't save");
  expect(button.getAttribute("aria-pressed")).toBe("false");
  expect((await open()).dataset.ready).toBeUndefined();
});

test("a message is checked, keeps its text when it fails, and is sent once", async () => {
  visit("/say-hi");
  const form = document.querySelector("form");
  const sent = [];
  let status = 503;
  startForm(form, {
    fetch: async (url, { body }) => {
      sent.push(JSON.parse(body));
      return { status };
    },
  });
  const submit = async () => {
    form.querySelector("button").click();
    await new Promise((resolve) => setTimeout(resolve));
  };
  const field = (label) => screen.getByLabelText(label);

  await submit();
  expect(sent).toHaveLength(0);
  expect(document.activeElement).toBe(field("Your name"));
  for (const label of ["Your name", "Your email", "Message"]) {
    expect(field(label).getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(field(label).getAttribute("aria-describedby")).textContent).toBeTruthy();
  }

  field("Your name").value = "Sari";
  field("Your email").value = "sari@example";
  field("Message").value = "Hello";
  await submit();
  expect(sent).toHaveLength(0);
  expect(document.activeElement).toBe(field("Your email"));

  field("Your email").value = "sari@example.com";
  await submit();
  expect(document.querySelector("[data-problem]").hidden).toBe(false);
  expect(field("Message").value).toBe("Hello");

  status = 200;
  form.querySelector("button").click();
  await submit();
  expect(sent).toHaveLength(2);
  expect(sent[1]).toEqual({ name: "Sari", email: "sari@example.com", body: "Hello", extra: "" });
  expect(form.hidden).toBe(true);
  expect(document.activeElement.textContent).toContain("Got it, thanks");
});
