import TimelineEntry from "../components/TimelineEntry.jsx";
import { education, experience } from "../content/experience.js";
import { profile } from "../content/profile.js";
import { skillGroups } from "../content/skills.js";

const facts = [
  { name: "Based in", value: profile.location },
  { name: "Languages", value: profile.languages.join(", ") },
  { name: "Interests", value: profile.interests.join(", ") },
];

export default function About() {
  return (
    <>
      <section className="page-head page-head--split wrap">
        <div>
          <h1>About {profile.shortName}</h1>
          <p className="lead">{profile.summary}</p>
        </div>
        <dl className="facts">
          {facts.map(({ name, value }) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section section--flush wrap">
        <h2>Work experience</h2>
        {experience.map(({ id, company, role, period, highlights }) => (
          <TimelineEntry
            key={id}
            id={id}
            title={company}
            subtitle={role}
            period={period}
            details={highlights}
          />
        ))}
      </section>

      <section className="section section--tinted">
        <div className="wrap">
          <h2>Skills</h2>
          <dl className="skills">
            {skillGroups.map(({ name, skills }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{skills.join(", ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section wrap">
        <h2>Education</h2>
        {education.map(({ school, degree, period, result, activities }) => (
          <TimelineEntry
            key={school}
            title={school}
            subtitle={degree}
            period={period}
            details={[result, ...activities]}
          />
        ))}
      </section>
    </>
  );
}
