/** One job or school: what and when on the left, the details on the right. */
export default function TimelineEntry({ id, title, subtitle, period, details }) {
  return (
    <article className="entry" id={id}>
      <div>
        <h3 className="entry__title">{title}</h3>
        <p>{subtitle}</p>
        <p className="muted">{period}</p>
      </div>
      <ul className="entry__details">
        {details.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
    </article>
  );
}
