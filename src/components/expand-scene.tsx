import Image, { type StaticImageData } from "next/image";

/**
 * A scroll scene between sections: a small photo grows until it fills the
 * screen while the two big words across it slide apart and off the edges.
 * The scene holds still (it's sticky) while that plays, driven by the scroll
 * in components/page-motion.tsx.
 *
 * The words sit over the photo with `mix-blend-difference`, so they read on
 * the photo and on the page around it, light theme or dark.
 *
 * It's decoration (the words are a slogan, the photo is mood), so it's
 * hidden from screen readers. With reduced motion it's one screen tall and
 * stays as it starts: the small photo with the words across it.
 */
export function ExpandScene({
  image,
  words: [left, right],
}: {
  image: StaticImageData;
  words: [string, string];
}) {
  return (
    <div data-expand aria-hidden="true" className="relative h-svh motion-safe:h-[220svh]">
      {/* The page colour behind is what the words blend with off the photo. */}
      <div className="sticky top-0 grid h-svh place-items-center overflow-clip bg-ink">
        <div data-expand-image className="absolute inset-0 overflow-hidden [clip-path:inset(30%_30%_round_2rem)]">
          <Image src={image} alt="" fill placeholder="blur" sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-black/25" />
        </div>
        <p
          className="relative flex flex-wrap justify-center gap-x-[0.22em] px-6 text-center font-display text-[clamp(3.75rem,13vw,13rem)] leading-[0.85] text-white uppercase mix-blend-difference"
        >
          <span data-expand-word="left">{left}</span>
          <span data-expand-word="right">{right}</span>
        </p>
      </div>
    </div>
  );
}
