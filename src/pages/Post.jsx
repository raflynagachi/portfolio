import PostDate from "../components/PostDate.jsx";
import ShareMenu from "../components/ShareMenu.jsx";
import Tags from "../components/Tags.jsx";
import { ui } from "../content/ui.js";

export default function Post({ post }) {
  return (
    <article className="wrap">
      <header className="intro">
        <h1>{post.title}</h1>
        <div className="byline">
          <p className="muted">
            <PostDate date={post.date} /> · {ui.minutesToRead(post.minutes)}
          </p>
          <ShareMenu path={`/blog/${post.slug}`} title={post.title} />
        </div>
        <Tags tags={post.tags} />
      </header>
      {post.tldr && (
        <aside className="tldr" aria-label={ui.tldr}>
          <strong>{ui.tldr}</strong>
          <p>{post.tldr}</p>
        </aside>
      )}
      {/* The HTML comes from our own Markdown files, never from visitors. */}
      {/* eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml */}
      <div className="post" dangerouslySetInnerHTML={{ __html: post.html }} />
      <p className="section">
        <a className="more" href="/blog">
          {ui.allPosts}
        </a>
      </p>
    </article>
  );
}
