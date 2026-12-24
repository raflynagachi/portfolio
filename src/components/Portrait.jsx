import { portrait } from "../content/images.js";
import { profile } from "../content/profile.js";
import { ui } from "../content/ui.js";
import Picture from "./Picture.jsx";

/** The pixel portrait on a flat pastel square. */
export default function Portrait() {
  return (
    <div className="portrait">
      <Picture image={portrait} alt={`${ui.portraitOf} ${profile.name}`} priority />
    </div>
  );
}
