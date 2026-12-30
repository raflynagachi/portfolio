import { ui } from "../content/ui.js";
import scriptUrl from "../thumbs-up.js?url&no-inline";

/**
 * Stays invisible, with its space kept, until src/thumbs-up.js hears from /api/thumbs-up.
 * `subject` is "project/<id>" or "post/<slug>"; changing it loses the thumbs up given so far.
 */
export default function ThumbsUp({ subject, title }) {
  const { ask, thanks, failed } = ui.thumbsUp;
  return (
    <>
      <button
        className="thumbs-up"
        type="button"
        aria-pressed="false"
        data-thumbs-up={subject}
        data-words={JSON.stringify({ ask, thanks, failed })}
      >
        <svg
          className="icon"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M7 11l4-9a3 3 0 0 1 3 3v4h5.66a2 2 0 0 1 2 2.3l-1.38 9a2 2 0 0 1-2 1.7H7zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
        </svg>
        <span data-label aria-live="polite">
          {ask}
        </span>
        <span className="visually-hidden">: {title} </span>
        <span data-count />
      </button>
      <script type="module" src={scriptUrl} />
    </>
  );
}
