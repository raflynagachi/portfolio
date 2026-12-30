import { renderToStaticMarkup } from "react-dom/server";
import App from "./App.jsx";
import { certifications } from "./content/certifications.js";
import { education, experience } from "./content/experience.js";
import { posts } from "./content/posts.js";
import { profile, socials } from "./content/profile.js";
import { projects } from "./content/projects.js";
import { alsoUsed, monitoring, tools } from "./content/skills.js";
import { ui } from "./content/ui.js";
import { routeFor, routes } from "./routes.js";

const absolute = (path) => new URL(path, profile.siteUrl).href;

const feedTitle = `${ui.blog} | ${profile.shortName}`;

const siteId = absolute("/#site");
const personId = absolute("/#naga");

// Tells search engines that Naga, Rafly Nagachi and the social profiles are one person.
const person = {
  "@type": "Person",
  "@id": personId,
  name: profile.name,
  alternateName: [profile.shortName, profile.nickname],
  url: absolute("/"),
  image: absolute("/icon.png"),
  jobTitle: profile.role,
  worksFor: { "@type": "Organization", name: profile.employer },
  alumniOf: { "@type": "CollegeOrUniversity", name: profile.school },
  address: { "@type": "PostalAddress", addressLocality: profile.city, addressCountry: "ID" },
  knowsAbout: ["Backend development", ...tools, ...alsoUsed, ...monitoring],
  sameAs: socials.map(({ url }) => url),
};

const projectList = () => ({
  "@type": "ItemList",
  itemListElement: projects.map(({ title, description, repo, link, stack }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": link ? "CreativeWork" : "SoftwareSourceCode",
      name: title,
      description: description,
      codeRepository: repo,
      url: link?.url,
      keywords: stack.join(", "),
    },
  })),
});

// What each page is about, in schema.org terms. Pages not listed here are plain web pages.
const pageData = {
  "/": () => ({ "@type": "ProfilePage", mainEntity: { "@id": personId } }),
  "/about": () => ({ "@type": "ProfilePage", mainEntity: { "@id": personId } }),
  "/project": () => ({ "@type": "CollectionPage", mainEntity: projectList() }),
  "/say-hi": () => ({ "@type": "ContactPage", about: { "@id": personId } }),
};

function structuredData({ path, title, description, post }) {
  const graph = [
    {
      "@type": "WebSite",
      "@id": siteId,
      url: absolute("/"),
      name: profile.shortName,
      alternateName: profile.nickname,
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    person,
    {
      ...(post && {
        "@type": "BlogPosting",
        headline: post.title,
        datePublished: post.date,
        ...(post.tags.length && { keywords: post.tags }),
        image: absolute(postImagePath(post)),
        author: { "@id": personId },
      }),
      ...(!post && (pageData[path]?.() ?? { "@type": "WebPage", about: { "@id": personId } })),
      "@id": absolute(path),
      url: absolute(path),
      name: title,
      description,
      inLanguage: "en",
      isPartOf: { "@id": siteId },
    },
  ];
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return `<script type="application/ld+json">${json.replaceAll("<", "\\u003c")}</script>`;
}

const postImagePath = ({ slug }) => `/blog/${slug}.png`;

function Head({ path, title, description, post }) {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {path ? (
        <>
          <link rel="canonical" href={absolute(path)} />
          <meta property="og:url" content={absolute(path)} />
        </>
      ) : (
        <meta name="robots" content="noindex" />
      )}
      {posts.length > 0 && (
        <link rel="alternate" type="application/rss+xml" title={feedTitle} href={absolute("/feed.xml")} />
      )}
      <meta property="og:type" content={post ? "article" : "website"} />
      <meta property="og:site_name" content={profile.shortName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:image" content={absolute(post ? postImagePath(post) : "/website.png")} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={post ? post.title : description} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}

/** Every page to prerender, and the file it is written to. */
export const files = [
  ...routes.map(({ path }) => ({ url: path, file: `${path.slice(1) || "index"}.html` })),
  { url: "/404", file: "404.html" },
];

/** The picture to draw for each post, for when it is shared. */
export const postImages = posts.map((post) => ({
  file: postImagePath(post).slice(1),
  title: post.title,
  name: profile.shortName,
}));

/** Fills index.html with the page at `url`. */
export function renderDocument(template, url) {
  const page = routeFor(url);
  const head = renderToStaticMarkup(<Head {...page} />);
  // Replacer functions: page text may contain "$&"-style patterns.
  return template
    .replace("<!--head-->", () => (page.path ? head + structuredData(page) : head))
    .replace("<!--app-->", () => renderToStaticMarkup(<App url={url} />));
}

export function renderSitemap() {
  const entries = routes.map(({ path, post }) => {
    const modified = post ? `<lastmod>${post.date}</lastmod>` : "";
    return `<url><loc>${absolute(path)}</loc>${modified}</url>`;
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    "</urlset>",
    "",
  ].join("\n");
}

const escapeXml = (text) =>
  text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** The blog as an RSS feed, with whole posts. Feed readers need full addresses, so "/..." links get the site's. */
export function renderFeed() {
  const items = posts.map(({ slug, title, description, date, tags, html }) => {
    const url = absolute(`/blog/${slug}`);
    const content = html.replace(/ (src|href)="([/#][^"]*)"/g, (_, name, link) => {
      return ` ${name}="${new URL(link, url).href}"`;
    });
    return [
      "<item>",
      `<title>${escapeXml(title)}</title>`,
      `<link>${url}</link>`,
      `<guid>${url}</guid>`,
      `<pubDate>${new Date(date).toUTCString()}</pubDate>`,
      ...tags.map((tag) => `<category>${escapeXml(tag)}</category>`),
      `<description>${escapeXml(description)}</description>`,
      `<content:encoded>${escapeXml(content)}</content:encoded>`,
      "</item>",
    ].join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">',
    "<channel>",
    `<title>${escapeXml(feedTitle)}</title>`,
    `<link>${absolute("/blog")}</link>`,
    `<description>${escapeXml(ui.blogLead)}</description>`,
    "<language>en</language>",
    `<atom:link href="${absolute("/feed.xml")}" rel="self" type="application/rss+xml"/>`,
    ...items,
    "</channel>",
    "</rss>",
    "",
  ].join("\n");
}

/** The whole site as one plain-text page, for AI assistants (see llmstxt.org). */
export function renderLlmsTxt() {
  return [
    `# ${profile.name} (${profile.nickname})`,
    `> ${profile.summary}`,
    profile.about.join("\n\n"),
    "## Facts",
    [
      `- Job: ${profile.role} at ${profile.employer}`,
      `- City: ${profile.city}, Indonesia`,
      `- Tools: ${[...tools, ...alsoUsed, ...monitoring].join(", ")}`,
      `- Education: ${education}`,
    ].join("\n"),
    "## Work",
    experience
      .map(({ company, period, note }) => `- ${company} (${period}): ${note}`)
      .join("\n"),
    "## Projects",
    projects
      .map(
        ({ title, repo, link, description, stack, status }) =>
          `- ${repo || link ? `[${title}](${repo ?? link.url})` : title}: ${description} Built with ${stack.join(", ")}.${status ? ` ${status}` : ""}`,
      )
      .join("\n"),
    "## Certificates",
    certifications.map(({ title, publisher }) => `- ${title} (${publisher})`).join("\n"),
    "## Pages",
    routes
      .map(({ path, title, description }) => `- [${title}](${absolute(path)}): ${description}`)
      .join("\n"),
    "## Profiles",
    socials.map(({ label, url }) => `- [${label}](${url})`).join("\n"),
  ]
    .join("\n\n")
    .concat("\n");
}
