import ProjectCard from "../components/ProjectCard.jsx";
import { projectAreas, projects } from "../content/projects.js";

const groups = projectAreas.map((area) => ({
  ...area,
  items: projects.filter((project) => project.area === area.id),
}));

export default function Projects() {
  return (
    <>
      <section className="page-head wrap">
        <h1>Projects</h1>
        <p className="lead">
          {projects.length} projects, from Go APIs to an Arduino parking gate. Most
          link to their source on GitHub.
        </p>
      </section>
      {groups.map(({ id, name, items }) => {
        const large = items.length < 4;
        return (
          <section key={id} className="section section--flush wrap">
            <h2>{name}</h2>
            <div className={large ? "cards cards--large" : "cards"}>
              {items.map((project) => (
                <ProjectCard key={project.title} project={project} large={large} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
