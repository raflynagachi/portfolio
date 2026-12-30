import ExternalLink from "../components/ExternalLink.jsx";
import { socials } from "../content/profile.js";
import { ui } from "../content/ui.js";
import scriptUrl from "../say-hi.js?url&no-inline";

const linkedIn = socials.find(({ id }) => id === "linkedin");

const Field = ({ name, as: Input = "input", ...props }) => (
  <div>
    <label htmlFor={name}>{ui.message.labels[name]}</label>
    <Input id={name} name={name} required aria-describedby={`${name}-error`} {...props} />
    <span className="form__error" id={`${name}-error`} />
  </div>
);

/** The markup of the message form; src/say-hi.js checks and sends it. */
export default function SayHi() {
  const { lead, extra, send, sending, sent, kept, errors, failed, tooMany, elsewhere, noScript } = ui.message;
  return (
    <>
      <section className="intro wrap">
        <h1>{ui.sayHi}</h1>
        <p className="lead">{lead}</p>
      </section>
      <section className="section wrap">
        <form className="form" noValidate data-say-hi data-words={JSON.stringify({ send, sending, errors, failed, tooMany })}>
          <Field name="name" autoComplete="name" maxLength={100} />
          <Field name="email" type="email" autoComplete="email" maxLength={254} />
          <Field name="body" as="textarea" rows={6} maxLength={5000} />
          {/* A trap for bots; people never see it. */}
          <div className="visually-hidden" aria-hidden="true">
            <label htmlFor="extra">{extra}</label>
            <input id="extra" name="extra" tabIndex={-1} autoComplete="off" />
          </div>
          <div role="alert">
            <p className="form__problem" data-problem hidden>
              <span>{failed}</span> <ExternalLink href={linkedIn.url}>{elsewhere}</ExternalLink>
            </p>
          </div>
          <div className="form__foot">
            <p className="muted small">{kept}</p>
            <button className="button" type="submit">
              {send}
            </button>
          </div>
        </form>
        <p className="form__sent" data-sent tabIndex={-1} hidden>
          {sent}
        </p>
        <noscript>
          <p>
            {noScript} <a href={linkedIn.url}>{elsewhere}</a>
          </p>
        </noscript>
        <script type="module" src={scriptUrl} />
      </section>
    </>
  );
}
