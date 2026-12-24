import ExternalLink from "./ExternalLink.jsx";
import Picture from "./Picture.jsx";

/** `large` cards sit two in a row, the others four. */
export default function ProjectCard({ project, large = false }) {
  const { title, description, stack, url, image } = project;
  return (
    <article className="card">
      <div className="card__frame">
        <Picture
          image={image}
          alt={`Screenshot of ${title}`}
          sizes={large ? "(min-width: 768px) 46vw, 92vw" : "(min-width: 1200px) 302px, (min-width: 600px) 46vw, 92vw"}
        />
      </div>
      <h3 className="card__title">
        <ExternalLink className="card__link" href={url}>
          {title}
        </ExternalLink>
      </h3>
      <p>{description}</p>
      <p className="card__meta">{stack.join(", ")}</p>
    </article>
  );
}
