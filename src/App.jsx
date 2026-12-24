import { useEffect } from "react";
import { Route, Routes, useLocation, useNavigationType } from "react-router";
import Footer from "./components/Footer.jsx";
import Header from "./components/Header.jsx";
import NotFound from "./pages/NotFound.jsx";
import { routeFor, routes } from "./routes.js";

export default function App() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    document.title = routeFor(pathname).title;
  }, [pathname]);

  useEffect(() => {
    if (navigationType === "POP") return; // first load, back and forward: the browser places the page
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, navigationType]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Routes>
          {routes.map(({ path, Page }) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
