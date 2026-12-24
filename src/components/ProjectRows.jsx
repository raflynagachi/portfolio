import ProjectLinks from "./ProjectLinks.jsx";

/** Projects as a plain list, without pictures. */
export default function ProjectRows({ projects }) {
  return (
    <ul className="rows rows--links">
      {projects.map((project) => (
        <li key={project.title}>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <ProjectLinks project={project} />
        </li>
      ))}
    </ul>
  );
}
