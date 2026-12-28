import { ui } from "../content/ui.js";
import Picture from "./Picture.jsx";
import ProjectLinks from "./ProjectLinks.jsx";

export default function ProjectCard({ project }) {
  const { title, description, stack, image, imageAlt } = project;
  return (
    <article className="card">
      <div className="card__frame">
        <Picture image={image} alt={imageAlt ?? `${ui.screenshotOf} ${title}`} sizes="(min-width: 600px) 300px, 80vw" />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <p className="muted small">{stack.join(", ")}</p>
      <ProjectLinks project={project} />
    </article>
  );
}
