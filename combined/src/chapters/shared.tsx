export function ExternalArrow() {
  return <span className="link-arrow" aria-hidden="true">↗</span>;
}

/** Appended to the accessible name after the visible text, so the name starts with what is on screen (WCAG 2.5.3). */
export function NewTab() {
  return <span className="visually-hidden"> (opens in new tab)</span>;
}

export function ExternalLink({ href, children, name }: { href: string; children: React.ReactNode; name: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children} <ExternalArrow /><span className="visually-hidden"> {name} (opens in new tab)</span>
    </a>
  );
}
