import { Link } from "react-router";
import ExternalLink from "../components/ExternalLink.jsx";
import Portrait from "../components/Portrait.jsx";
import ProjectCard from "../components/ProjectCard.jsx";
import SeatLock from "../components/SeatLock.jsx";
import { experience, featuredWork } from "../content/experience.js";
import { profile, socials } from "../content/profile.js";
import { projects } from "../content/projects.js";

const linkedin = socials.find(({ id }) => id === "linkedin");
const goProjects = projects.filter(({ area }) => area === "go");
const [current, ...previous] = experience.map(({ company }) => company);

export default function Home() {
  return (
    <>
      <section className="hero wrap">
        <div className="hero__text">
          <h1>
            {profile.shortName}, {profile.role} in {profile.city}
          </h1>
          <div>
            <p className="lead">
              {profile.summary} Now at {current}, before that at {previous.join(" and ")}.
            </p>
            <div className="actions">
              <ExternalLink className="button" href={linkedin.url}>
                Message on LinkedIn
              </ExternalLink>
              <Link className="button button--outline" to="/about">
                See work experience
              </Link>
            </div>
          </div>
        </div>
        <Portrait />
      </section>

      <section className="section section--tinted">
        <div className="wrap split">
          <div className="split__text">
            <h2>{featuredWork.title}</h2>
            <p className="lead">{featuredWork.description}</p>
            <p>
              Pick a seat and send two bookings for it at the same moment. The first one to reach
              Redis gets the lock. This is a simplified model that runs in your browser.
            </p>
          </div>
          <SeatLock />
        </div>
      </section>

      <section className="section wrap">
        <h2>Work experience</h2>
        <ul className="jobs">
          {experience.map(({ id, company, role, period, summary }) => (
            <li key={id} className="job">
              <h3 className="entry__title">
                <Link className="card__link" to={`/about#${id}`}>
                  {company}
                </Link>
              </h3>
              <p>
                {role}
                <br />
                <span className="muted">{period}</span>
              </p>
              <p>{summary}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section section--flush wrap">
        <h2>Go projects</h2>
        <div className="cards cards--large">
          {goProjects.map((project) => (
            <ProjectCard key={project.title} project={project} large />
          ))}
        </div>
        <Link className="button button--outline section__more" to="/project">
          See all {projects.length} projects
        </Link>
      </section>
    </>
  );
}
