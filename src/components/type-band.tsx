import Image, { type StaticImageData } from "next/image";
import { Fragment } from "react";

export type TypeBandItem = {
  word: string;
  /** A small photo set into the line after the word. */
  image?: StaticImageData;
  /** Set the word in the site's accent colour, solid or as hollow letters. */
  tone?: "accent" | "hollow";
};

const tones = {
  accent: "text-ember",
  hollow: "text-transparent [-webkit-text-stroke:0.022em_var(--color-ember)]",
};

/**
 * Two rows of oversized words, with small photos set into the line, that
 * slide in opposite directions as the page scrolls past (`data-hscroll` in
 * page-motion.tsx). Each site passes its own words and type style.
 *
 * With `block`, the band sits on a solid block of the site's accent colour,
 * with the words in the page's background colour (so the accent tones, and
 * the outlines of hollow words, turn that colour too).
 *
 * It's decoration that repeats what the page already says, so screen readers
 * skip it. Without motion the rows simply sit still.
 */
export function TypeBand({
  rows,
  className = "py-20 lg:py-28",
  typeClassName = "",
  block = false,
}: {
  rows: readonly [readonly TypeBandItem[], readonly TypeBandItem[]];
  /** Spacing around the band (replaces the default padding). */
  className?: string;
  /** Font, size and colour of the words. */
  typeClassName?: string;
  /** Set the band on a block of the accent colour. */
  block?: boolean;
}) {
  return (
    <div aria-hidden="true" className={`overflow-hidden ${block ? "bg-ember" : ""} ${className}`}>
      {rows.map((row, r) => (
        <div
          key={r}
          data-hscroll={r === 1 ? "right" : "left"}
          className={`flex w-max items-center gap-[0.28em] leading-[1.05] whitespace-nowrap ${
            block ? "text-ink [--color-ember:var(--color-ink)]" : ""
          } ${typeClassName} ${
            r === 1 ? "mt-[0.08em] pl-[0.6em]" : ""
          }`}
        >
          {row.map((item, i) => (
            <Fragment key={i}>
              <span className={item.tone ? tones[item.tone] : undefined}>{item.word}</span>
              {item.image && (
                <span className="relative inline-block h-[0.74em] w-[1.5em] shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 240px, 28vw"
                    className="object-cover"
                  />
                </span>
              )}
            </Fragment>
          ))}
        </div>
      ))}
    </div>
  );
}
