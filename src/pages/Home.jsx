import DragonGame from "../components/DragonGame.jsx";
import Portrait from "../components/Portrait.jsx";
import ProjectRows from "../components/ProjectRows.jsx";
import { posts } from "../content/posts.js";
import { profile } from "../content/profile.js";
import { projects } from "../content/projects.js";
import { ui } from "../content/ui.js";

const latestPosts = posts.filter(({ draft }) => !draft).slice(0, 2);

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
        <a className="more" href="/say-hi">
          {ui.sayHi}
        </a>
      </section>

      <section className="section wrap">
        <h2>{ui.thingsIMade}</h2>
        <ProjectRows projects={projects.filter(({ onHome }) => onHome)} />
        <a className="more" href="/project">
          {ui.allProjects}
        </a>
      </section>

      {latestPosts.length > 0 && (
        <section className="section wrap">
          <h2>{ui.thingsIWrote}</h2>
          <ul className="rows">
            {latestPosts.map(({ slug, title, description }) => (
              <li key={slug}>
                <h3>
                  <a className="cover-link" href={`/blog/${slug}`}>
                    {title}
                  </a>
                </h3>
                <p>{description}</p>
              </li>
            ))}
          </ul>
          <a className="more" href="/blog">
            {ui.allPosts}
          </a>
        </section>
      )}

      <section className="section wrap">
        <h2>{ui.dragon.title}</h2>
        <p className="muted">{ui.dragon.lead}</p>
        <DragonGame />
      </section>
    </>
  );
}
