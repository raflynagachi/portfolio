import { ui } from "../content/ui.js";

export default function Tags({ tags }) {
  if (!tags.length) return null;
  return (
    <ul className="tags" aria-label={ui.tags}>
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}
