import PostDate from "../components/PostDate.jsx";
import Tags from "../components/Tags.jsx";
import { posts } from "../content/posts.js";
import { ui } from "../content/ui.js";

export default function Blog() {
  return (
    <>
      <section className="intro wrap">
        <h1>{ui.blog}</h1>
        <p className="lead">{ui.blogLead}</p>
      </section>
      <section className="section wrap">
        <ul className="rows">
          {posts.map(({ slug, title, description, date, tags, minutes, draft }) => (
            <li key={slug}>
              <p className="small">
                <PostDate date={date} />
                <span className="read-time">{ui.minutesToRead(minutes)}</span>
                {draft && <mark>draft</mark>}
              </p>
              <div>
                <h2>
                  <a className="cover-link" href={`/blog/${slug}`}>
                    {title}
                  </a>
                </h2>
                <p>{description}</p>
                <Tags tags={tags} />
              </div>
            </li>
          ))}
        </ul>
        <a className="more" href="/feed.xml">
          {ui.feed}
        </a>
      </section>
    </>
  );
}
