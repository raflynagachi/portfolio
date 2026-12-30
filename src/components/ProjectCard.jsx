import { ui } from "../content/ui.js";
import Picture from "./Picture.jsx";
import ProjectLinks from "./ProjectLinks.jsx";
import ThumbsUp from "./ThumbsUp.jsx";

export default function ProjectCard({ project }) {
  const { id, title, description, stack, image, imageAlt } = project;
  return (
    <article className="card">
      <div className="card__frame">
        <Picture image={image} alt={imageAlt ?? `${ui.screenshotOf} ${title}`} sizes="(min-width: 600px) 300px, 80vw" />
      </div>
      <h2>{title}</h2>
      <p>{description}</p>
      <p className="muted small">{stack.join(", ")}</p>
      <div className="card__foot">
        <ProjectLinks project={project} />
        <ThumbsUp subject={`project/${id}`} title={title} />
      </div>
    </article>
  );
}
