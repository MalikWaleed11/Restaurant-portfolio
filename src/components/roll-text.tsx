/**
 * A link label that rolls up out of view on hover or keyboard focus while a
 * copy in the site's accent colour rolls in from below (see `.roll` in
 * globals.css). The copy is hidden from screen readers, so the link's name is
 * read once.
 */
export function RollText({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}
