"use client";

import Image from "next/image";
import { useEffect, useId, useRef } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { signatureDishes } from "@/data/menu";
import { gsap, MOTION_OK } from "@/lib/gsap";

const dish = signatureDishes.find((d) => d.name === "Charred Market Greens") ?? signatureDishes[0];

/** Steam wisps over the plate: where each one sits across it, and its delay. */
const steam = [
  { left: "36%", delay: 0 },
  { left: "50%", delay: 0.06 },
  { left: "63%", delay: 0.12 },
];

/** Sparks that fly up as the lid comes off: a sideways drift and a height. */
const sparks = Array.from({ length: 10 }, (_, i) => ({
  x: ((i * 37) % 100) - 50,
  rise: 150 + ((i * 53) % 140),
  size: 3 + (i % 3) * 1.5,
  delay: (i % 5) * 0.03,
}));

/**
 * A copper cloche on a plate, lifted off by the scroll. While the scene
 * holds still the lid rattles, warm light leaks from under its rim, then it
 * lifts away and tips back, steam and sparks rise, and the plate turns up to
 * face you with the dish on it.
 *
 * The plate and lid are drawn in the same perspective (the plate tipped
 * back 58°, the lid's rim the same squashed circle), and everything that
 * moves is a transform or opacity. With reduced motion the scene is one
 * screen tall and starts uncovered, plate flat, caption showing.
 */
export function Cloche() {
  const ref = useRef<HTMLElement>(null);
  const id = useId();

  useEffect(() => {
    const scene = ref.current;
    if (!scene) return;
    const q = gsap.utils.selector(scene);
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.fromTo(q("[data-cloche-lid]"), { opacity: 1 }, { opacity: 1, duration: 0 }, 0)
        // The rattle.
        .to(q("[data-cloche-lid]"), { rotate: -2.5, duration: 0.025 }, 0.01)
        .to(q("[data-cloche-lid]"), { rotate: 2.5, duration: 0.025 })
        .to(q("[data-cloche-lid]"), { rotate: -1.5, duration: 0.025 })
        .to(q("[data-cloche-lid]"), { rotate: 0, duration: 0.025 })
        .fromTo(q("[data-cloche-leak]"), { opacity: 0 }, { opacity: 1, duration: 0.1 }, 0.02)
        .to(q("[data-cloche-leak]"), { opacity: 0, duration: 0.15 }, 0.22)
        // Off it comes.
        .to(q("[data-cloche-lid]"), { yPercent: -95, xPercent: 18, rotate: 16, duration: 0.3, ease: "power2.in" }, 0.12)
        .to(q("[data-cloche-lid]"), { opacity: 0, duration: 0.1 }, 0.34)
        // The plate turns up to face you.
        .fromTo(q("[data-cloche-plate]"), { rotateX: 58, rotateZ: -24, scale: 0.9 }, { rotateX: 0, rotateZ: 0, scale: 1, duration: 0.38, ease: "power2.inOut" }, 0.3)
        .fromTo(q("[data-cloche-shadow]"), { scaleY: 0.53 }, { scaleY: 1, opacity: 0.4, duration: 0.38, ease: "power2.inOut" }, 0.3)
        .fromTo(q("[data-cloche-caption]"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.66)
        .to({}, { duration: 0.18 });

      // Steam curls up and thins out; sparks fly and fade.
      q("[data-cloche-steam]").forEach((wisp, i) => {
        tl.fromTo(
          wisp,
          { opacity: 0, y: 30, scaleY: 0.6 },
          {
            keyframes: [
              { opacity: 0.75, y: -40, scaleY: 1, duration: 0.16 },
              { opacity: 0, y: -170, scaleY: 1.4, duration: 0.26 },
            ],
          },
          0.18 + steam[i].delay,
        );
      });
      q("[data-cloche-spark]").forEach((spark, i) => {
        const s = sparks[i];
        tl.fromTo(
          spark,
          { opacity: 0, x: 0, y: 0 },
          {
            keyframes: [
              { opacity: 1, duration: 0.05 },
              { opacity: 0, x: s.x * 2.4, y: -s.rise * 1.4, duration: 0.3 },
            ],
          },
          0.16 + s.delay,
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={ref} aria-labelledby="cloche-title" className="relative motion-safe:h-[220svh]">
      <div className="relative flex flex-col items-center justify-center overflow-clip px-6 py-24 text-center motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:py-0">
        {/* A warm spot on the table where the plate sits. */}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_50%_45%_at_50%_55%,rgb(232_135_58/0.16),transparent_70%)]" />

        <p className="eyebrow">Tonight&apos;s first plate</p>
        <h2 id="cloche-title" className="mt-3 font-display text-5xl leading-none sm:text-6xl">
          Lift the <em className="text-ember">lid.</em>
        </h2>

        <div className="relative my-8 aspect-square w-[min(74vw,44svh,28rem)] [perspective:1400px] sm:my-10">
          <div data-cloche-shadow aria-hidden="true" className="absolute inset-[4%] translate-y-[6%] rounded-full bg-black opacity-60 blur-2xl will-change-transform" />
          {/* The plate: stoneware rim round the dish. */}
          <div
            data-cloche-plate
            className="relative size-full rounded-full bg-[radial-gradient(circle_at_35%_30%,#3a322b,#1c1713_70%)] p-[5%] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08),inset_0_-10px_30px_rgb(0_0_0/0.5)] will-change-transform"
          >
            <div className="relative size-full overflow-hidden rounded-full shadow-[0_0_0_2px_rgb(0_0_0/0.5)]">
              <Image src={dish.image} alt={dish.alt} fill placeholder="blur" sizes="(min-width: 640px) 28rem, 74vw" className="scale-[1.18] object-cover object-[52%_88%]" />
            </div>
          </div>

          {/* Warm light escaping from under the rim as the lid rattles. */}
          <div
            data-cloche-leak
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 h-[42%] w-[100%] -translate-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgb(255_214_160/0.65),rgb(232_135_58/0.25)_45%,transparent_70%)] opacity-0"
          />

          {steam.map((wisp, i) => (
            <svg
              key={wisp.left}
              data-cloche-steam
              aria-hidden="true"
              viewBox="0 0 24 120"
              className="pointer-events-none absolute bottom-[45%] w-[9%] -translate-x-1/2 opacity-0 will-change-transform"
              style={{ left: wisp.left }}
            >
              <defs>
                <linearGradient id={`${id}-steam-${i}`} x1="0" x2="0" y1="1" y2="0">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.7" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M12 118C2 100 22 86 12 68S2 34 12 18 14 4 12 0" fill="none" stroke={`url(#${id}-steam-${i})`} strokeWidth="5" strokeLinecap="round" />
            </svg>
          ))}

          {sparks.map((s, i) => (
            <span
              key={i}
              data-cloche-spark
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-1/2 rounded-full bg-[#ffd9a0] opacity-0 shadow-[0_0_10px_3px_rgb(232_135_58/0.7)] will-change-transform"
              style={{ width: s.size, height: s.size }}
            />
          ))}

          {/* The cloche: a copper dome whose rim matches the tipped-back plate. */}
          <svg
            data-cloche-lid
            aria-hidden="true"
            viewBox="0 0 200 172"
            className="pointer-events-none absolute top-[-2.5%] left-[6.25%] w-[87.5%] origin-[98%_70%] overflow-visible opacity-0 will-change-transform"
          >
            <defs>
              <radialGradient id={`${id}-dome`} cx="0.36" cy="0.22" r="0.85">
                <stop offset="0" stopColor="#ffe7c7" />
                <stop offset="0.18" stopColor="#e9a066" />
                <stop offset="0.5" stopColor="#b2622a" />
                <stop offset="0.8" stopColor="#6b3414" />
                <stop offset="1" stopColor="#3d1c08" />
              </radialGradient>
              <linearGradient id={`${id}-rim`} x1="0" x2="1">
                <stop offset="0" stopColor="#5a2c10" />
                <stop offset="0.35" stopColor="#d88a4e" />
                <stop offset="0.6" stopColor="#f5c99a" />
                <stop offset="1" stopColor="#6b3414" />
              </linearGradient>
            </defs>
            {/* Dome: the top half of a circle, closed by the front half of the rim. */}
            <path d="M4 120A96 96 0 0 1 196 120A96 51 0 0 1 4 120Z" fill={`url(#${id}-dome)`} />
            <path d="M4 120A96 51 0 0 0 196 120" fill="none" stroke={`url(#${id}-rim)`} strokeWidth="6" />
            <path d="M36 74C48 52 70 40 92 36" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
            <path d="M150 140C166 134 178 126 184 116" fill="none" stroke="#ffb36b" strokeOpacity="0.4" strokeWidth="3" strokeLinecap="round" />
            {/* The handle, at the top of the dome. */}
            <ellipse cx="100" cy="40" rx="11" ry="5" fill="#6b3414" />
            <rect x="96" y="27" width="8" height="13" fill="#8a461b" />
            <circle cx="100" cy="24" r="9" fill={`url(#${id}-dome)`} />
          </svg>
        </div>

        <div data-cloche-caption className="max-w-md">
          <p className="text-xs font-semibold tracking-[0.25em] text-ember uppercase">{dish.course}</p>
          <p className="mt-2 font-display text-3xl">{dish.name}</p>
          <p className="mt-2 text-cream/75">{dish.blurb}</p>
          <a href="#menu" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ember hover:underline">
            See the full menu <ArrowRightIcon />
          </a>
        </div>
      </div>
    </section>
  );
}
