import { renderToStaticMarkup } from "react-dom/server";
import App from "./App.jsx";
import { certifications } from "./content/certifications.js";
import { education, experience } from "./content/experience.js";
import { profile, socials } from "./content/profile.js";
import { projects } from "./content/projects.js";
import { alsoUsed, monitoring, tools } from "./content/skills.js";
import { routeFor, routes } from "./routes.js";

const absolute = (path) => new URL(path, profile.siteUrl).href;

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
  itemListElement: projects.map(({ title, description, repo, stack }, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "SoftwareSourceCode",
      name: title,
      description: description,
      codeRepository: repo,
      keywords: stack.join(", "),
    },
  })),
});

// What each page is about, in schema.org terms. Pages not listed here are plain web pages.
const pageData = {
  "/": () => ({ "@type": "ProfilePage", mainEntity: { "@id": personId } }),
  "/about": () => ({ "@type": "ProfilePage", mainEntity: { "@id": personId } }),
  "/project": () => ({ "@type": "CollectionPage", mainEntity: projectList() }),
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
      <meta property="og:type" content={post ? "article" : "website"} />
      <meta property="og:site_name" content={profile.shortName} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:image" content={absolute("/website.png")} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={description} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}

/** Every page to prerender, and the file it is written to. */
export const files = [
  ...routes.map(({ path }) => ({ url: path, file: `${path.slice(1) || "index"}.html` })),
  { url: "/404", file: "404.html" },
];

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
        ({ title, repo, description, stack }) =>
          `- [${title}](${repo}): ${description} Built with ${stack.join(", ")}.`,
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
