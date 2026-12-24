import DragonGame from "../components/DragonGame.jsx";
import Portrait from "../components/Portrait.jsx";
import ProjectRows from "../components/ProjectRows.jsx";
import { profile } from "../content/profile.js";
import { projects } from "../content/projects.js";
import { ui } from "../content/ui.js";

export default function Home() {
  return (
    <>
      <section className="intro wrap">
        <Portrait />
        <h1>
          {ui.hello} {profile.nickname}.
        </h1>
        <p className="lead">{profile.intro}</p>
        <p className="lead">{profile.now}</p>
      </section>

      <section className="section wrap">
        <h2>{ui.dragon.title}</h2>
        <p className="muted">{ui.dragon.lead}</p>
        <DragonGame />
      </section>

      <section className="section wrap">
        <h2>{ui.thingsIMade}</h2>
        <ProjectRows projects={projects.filter(({ onHome }) => onHome)} />
        <a className="more" href="/project">
          {ui.allProjects}
        </a>
      </section>
    </>
  );
}
