/** A link to another site, opened in a new tab. */
export default function ExternalLink({ children, ...props }) {
  return (
    <a target="_blank" rel="noreferrer" {...props}>
      {children}
    </a>
  );
}
