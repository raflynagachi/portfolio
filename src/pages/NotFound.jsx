import { ui } from "../content/ui.js";

export default function NotFound() {
  return (
    <section className="intro wrap">
      <h1>{ui.notFound}</h1>
      <p className="lead">{ui.nothingHere}</p>
      <a className="more" href="/">
        {ui.goHome}
      </a>
    </section>
  );
}
