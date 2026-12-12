import { Children, cloneElement, isValidElement, type CSSProperties, type ReactNode } from "react";

/**
 * A hero title whose letters rise into view one after another, each word in
 * its own clipping mask (see `.rise-char` in globals.css).
 *
 * The animation is plain CSS, so it starts with the page's first paint
 * instead of waiting for the JavaScript to load: on a slow phone that's
 * seconds sooner. Elements inside the title (like an `<em>`) keep their
 * styling.
 *
 * Split into letters, a title could be read out letter by letter, so the
 * heading is named with its plain text and the letters are hidden from
 * screen readers. The page's text stays the same for search engines.
 */
export function RisingTitle({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  const [letters, count] = splitLetters(children);
  return (
    <h1 id={id} className={className} aria-label={textOf(children)}>
      <span aria-hidden="true" style={{ "--chars": count } as CSSProperties}>
        {letters}
      </span>
    </h1>
  );
}

/** The title with each letter in its own span, and how many letters there are. */
function splitLetters(children: ReactNode): [ReactNode, number] {
  let letter = 0;
  const split = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (typeof child === "string") {
        // Keep the spaces outside the words, so lines still break between them.
        return child.split(/(\s+)/).map((part, i) =>
          part.trim() === "" ? (
            part
          ) : (
            <span key={i} className="rise-mask">
              {Array.from(part).map((char, j) => (
                <span key={j} className="rise-char" style={{ "--char": letter++ } as CSSProperties}>
                  {char}
                </span>
              ))}
            </span>
          ),
        );
      }
      if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
        return cloneElement(child, undefined, split(child.props.children));
      }
      return child;
    });
  const letters = split(children);
  return [letters, letter];
}

/** The words of a title, as one plain string. */
export function textOf(node: ReactNode): string {
  const gather = (n: ReactNode): string => {
    if (typeof n === "string" || typeof n === "number") return String(n);
    if (Array.isArray(n)) return n.map(gather).join("");
    if (isValidElement<{ children?: ReactNode }>(n)) return gather(n.props.children);
    return "";
  };
  return gather(node).replace(/\s+/g, " ").trim();
}
