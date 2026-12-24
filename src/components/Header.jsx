import { profile } from "../content/profile.js";
import { ui } from "../content/ui.js";
import { pages } from "../routes.js";

export default function Header({ page }) {
  return (
    <header className="header wrap">
      <a className="header__name" href="/" aria-current={page.path === "/" ? "page" : undefined}>
        {profile.shortName}
      </a>
      <nav className="header__nav" aria-label={ui.mainNav}>
        {pages
          .filter(({ label }) => label)
          .map(({ path, label }) => (
            <a
              key={path}
              href={path}
              aria-current={path === page.path ? "page" : path === page.section ? "true" : undefined}
            >
              {label}
            </a>
          ))}
      </nav>
      <button className="theme" type="button" aria-label={ui.theme} title={ui.theme}>
        <svg className="icon" viewBox="0 0 16 16" aria-hidden="true">
          <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5Z" fill="currentColor" />
        </svg>
      </button>
    </header>
  );
}
