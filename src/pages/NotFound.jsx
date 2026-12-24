import { Link } from "react-router";
import Portrait from "../components/Portrait.jsx";

export default function NotFound() {
  return (
    <section className="hero wrap">
      <div className="hero__text">
        <h1>Page not found</h1>
        <div>
          <p className="lead">There is nothing at this address. The work is one click away.</p>
          <div className="actions">
            <Link className="button" to="/">
              Go to the home page
            </Link>
            <Link className="button button--outline" to="/project">
              See projects
            </Link>
          </div>
        </div>
      </div>
      <Portrait />
    </section>
  );
}
