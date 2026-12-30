import { createElement } from "react";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import { ui } from "./content/ui.js";
import { routeFor } from "./routes.js";

/** One whole page. It only ever runs at build time and in the dev server, never in the browser. */
export default function App({ url }) {
  const page = routeFor(url);
  return (
    <>
      <a className="skip-link" href="#main">
        {ui.skip}
      </a>
      <Header page={page} />
      <main id="main" tabIndex={-1}>
        {createElement(page.Page, { post: page.post })}
      </main>
      <Footer page={page} />
    </>
  );
}
