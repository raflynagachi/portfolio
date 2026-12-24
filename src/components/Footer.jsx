import { Link } from "react-router";
import { profile, socials } from "../content/profile.js";
import { routes } from "../routes.js";
import ExternalLink from "./ExternalLink.jsx";

const social = Object.fromEntries(socials.map((entry) => [entry.id, entry]));

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <h2 className="footer__title">Contact {profile.shortName}</h2>
        <div className="actions">
          <ExternalLink className="button button--light" href={social.linkedin.url}>
            Message on LinkedIn
          </ExternalLink>
          <ExternalLink className="button button--light-outline" href={social.github.url}>
            See code on GitHub
          </ExternalLink>
        </div>
        <div className="footer__directory">
          <p>
            {profile.name}
            <br />
            {profile.role}, {profile.location}
          </p>
          <ul>
            {routes.map(({ path, label }) => (
              <li key={path}>
                <Link to={path}>{label}</Link>
              </li>
            ))}
          </ul>
          <ul>
            {socials.map(({ id, label, url }) => (
              <li key={id}>
                <ExternalLink href={url}>{label}</ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
