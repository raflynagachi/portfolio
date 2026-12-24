import { StrictMode } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App.jsx";
import { profile } from "./content/profile.js";
import { routeFor, routes } from "./routes.js";

function Head({ title, description, path }) {
  const image = `${profile.siteUrl}/website.png`;
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      {path ? <link rel="canonical" href={profile.siteUrl + path} /> : <meta name="robots" content="noindex" />}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={profile.siteUrl + (path ?? "")} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta name="twitter:card" content="summary_large_image" />
    </>
  );
}

/** Every page to prerender, and the file it is written to. */
export const pages = [
  ...routes.map(({ path }) => ({ url: path, file: `${path.slice(1) || "index"}.html` })),
  { url: "/404", file: "404.html" },
];

export function renderPage(url) {
  return {
    head: renderToStaticMarkup(<Head {...routeFor(url)} />),
    html: renderToString(
      <StrictMode>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </StrictMode>,
    ),
  };
}
