import { Children, cloneElement, isValidElement, type CSSProperties, type ReactNode } from "react";

/**
 * A hero title whose words rise into view one after another. Each word sits
 * in a clipping mask and slides up out of it (see `.rise-word` in
 * globals.css).
 *
 * The animation is plain CSS, so it starts with the page's first paint
 * instead of waiting for the JavaScript to load: on a slow phone that's
 * seconds sooner. Elements inside the title (like an `<em>`) keep their
 * styling, and screen readers read the words as one sentence.
 */
export function RisingWords({ children }: { children: ReactNode }) {
  let word = 0;

  const split = (node: ReactNode): ReactNode =>
    Children.map(node, (child) => {
      if (typeof child === "string") {
        // Keep the spaces outside the words, so lines still break between them.
        return child.split(/(\s+)/).map((part, i) =>
          part.trim() === "" ? (
            part
          ) : (
            <span key={i} className="rise-mask">
              <span className="rise-word" style={{ "--word": word++ } as CSSProperties}>
                {part}
              </span>
            </span>
          ),
        );
      }
      if (isValidElement<{ children?: ReactNode }>(child) && child.props.children !== undefined) {
        return cloneElement(child, undefined, split(child.props.children));
      }
      return child;
    });

  return <>{split(children)}</>;
}
