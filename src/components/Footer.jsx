import { socials } from "../content/profile.js";
import { ui } from "../content/ui.js";
import ExternalLink from "./ExternalLink.jsx";

export default function Footer() {
  return (
    <footer className="footer wrap">
      <h2>{ui.sayHi}</h2>
      <ul>
        {socials.map(({ id, label, url }) => (
          <li key={id}>
            <ExternalLink rel="me noreferrer" href={url}>{label}</ExternalLink>
          </li>
        ))}
      </ul>
    </footer>
  );
}
