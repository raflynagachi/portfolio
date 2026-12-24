import ExternalLink from "../components/ExternalLink.jsx";
import Picture from "../components/Picture.jsx";
import { certifications } from "../content/certifications.js";

export default function Certifications() {
  return (
    <>
      <section className="page-head wrap">
        <h1>Certifications</h1>
        <p className="lead">
          {certifications.length} certificates in Go, Python, data science and machine learning.
          Where the publisher has a public record, the link goes there.
        </p>
      </section>
      <section className="section section--flush wrap">
        <div className="cards">
          {certifications.map(({ title, publisher, url, image }) => (
            <article key={title} className="card">
              <div className="card__frame card__frame--whole">
                <Picture
                  image={image}
                  alt={`Certificate: ${title}`}
                  sizes="(min-width: 1200px) 270px, (min-width: 600px) 42vw, 84vw"
                />
              </div>
              <h2 className="card__title">
                <ExternalLink className="card__link" href={url ?? image.src}>
                  {title}
                </ExternalLink>
              </h2>
              <p className="card__meta">{publisher}</p>
              <p className="card__action">{url ? "Verify certificate" : "View certificate"}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
