import ExternalLink from "../components/ExternalLink.jsx";
import { certifications } from "../content/certifications.js";
import { education, experience } from "../content/experience.js";
import { profile } from "../content/profile.js";
import { alsoUsed, monitoring, tools } from "../content/skills.js";
import { ui } from "../content/ui.js";

export default function About() {
  return (
    <>
      <section className="intro wrap">
        <h1>{ui.aboutMe}</h1>
        {profile.about.map((paragraph) => (
          <p key={paragraph} className="lead">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="section wrap">
        <h2>{ui.whereIveBeen}</h2>
        <ol className="rows">
          {experience.map(({ company, period, note }, index) => (
            <li key={company}>
              <div>
                <h3>
                  {company}
                  {index === 0 && <mark>{ui.now}</mark>}
                </h3>
                <p className="small">{period}</p>
              </div>
              <p>{note}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="section wrap">
        <h2>{ui.smallFacts}</h2>
        <dl className="rows">
          <div>
            <dt>{ui.reachFor}</dt>
            <dd>{tools.join(", ")}</dd>
          </div>
          <div>
            <dt>{ui.alsoUsed}</dt>
            <dd>{alsoUsed.join(", ")}</dd>
          </div>
          <div>
            <dt>{ui.monitoring}</dt>
            <dd>{monitoring.join(", ")}</dd>
          </div>
          <div>
            <dt>{ui.studied}</dt>
            <dd>{education}</dd>
          </div>
          <div>
            <dt>{ui.afterWork}</dt>
            <dd>{profile.offDuty}</dd>
          </div>
        </dl>
      </section>

      <section className="section wrap" id="certificates">
        <h2>{ui.certificates}</h2>
        <ul className="rows rows--wide">
          {certifications.map(({ title, publisher, url, image }) => (
            <li key={title}>
              <h3>
                <ExternalLink className="cover-link" href={url ?? image.src}>
                  {title}
                </ExternalLink>
              </h3>
              <p>{publisher}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
