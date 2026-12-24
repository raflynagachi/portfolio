import ProjectCard from "../components/ProjectCard.jsx";
import { projects } from "../content/projects.js";
import { ui } from "../content/ui.js";

export default function Projects() {
  return (
    <>
      <section className="intro wrap">
        <h1>{ui.thingsIMade}</h1>
        <p className="lead">{ui.projectsLead}</p>
      </section>
      <section className="section wrap cards">
        {projects.map((project) => (
          <ProjectCard key={project.title} project={project} />
        ))}
      </section>
    </>
  );
}
