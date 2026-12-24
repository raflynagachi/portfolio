import { portrait } from "../content/images.js";
import { profile } from "../content/profile.js";
import Picture from "./Picture.jsx";

/** The pixel portrait on its blue ground. */
export default function Portrait() {
  return (
    <div className="portrait">
      <Picture image={portrait} alt={`Pixel-art portrait of ${profile.shortName}`} priority />
    </div>
  );
}
