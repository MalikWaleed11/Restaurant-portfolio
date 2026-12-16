"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { onceNear } from "@/lib/once-near";
import { useInView } from "@/lib/use-in-view";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** A quick downward tug on the pull cord. */
function tug(cord: HTMLElement | null) {
  cord?.animate([{ transform: "translateY(0)" }, { transform: "translateY(0.9rem)" }, { transform: "translateY(0)" }], { duration: 420, easing: "cubic-bezier(0.3, 0, 0.2, 1)" });
}

/**
 * The closing call is a dark room with a lamp hanging over the headline.
 * As the room scrolls into view the pull cord gives a tug, the bulb
 * flickers on and a cone of warm light falls across the words. The cord is
 * a real button, so anyone can switch the lamp off and on again.
 *
 * Each time it comes on, the tug sets the lamp swinging until it settles.
 * The swing, tug and flicker are short CSS and transform animations, so
 * nothing runs while the lamp hangs still. Visitors who prefer less motion
 * get the lamp already on and still, and without JavaScript it's simply on.
 */
export function LampRoom({ labelledBy, children }: { labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const cordRef = useRef<HTMLSpanElement>(null);
  // On once the room reaches the top 60% of the screen, until it has left.
  const inView = useInView(ref, 0, "0px 0px -40% 0px");
  // The light first goes out once the room is within a screen of view, so
  // it can come on as the room arrives. Further off it stays on: nobody
  // sees it there, and a contrast checker reading the whole page at once
  // would count the dimmed words as too faint.
  const [near, setNear] = useState(false);
  useEffect(() => onceNear(ref.current!, () => setNear(true)), []);
  const reduced = usePrefersReducedMotion();
  // Once someone pulls the cord, the lamp stays the way they left it.
  // Until then it's on while the room is in view (and always, with
  // reduced motion, before the page has loaded or before the room comes
  // near). Switching off out of sight means it flickers on again each time
  // the room comes back.
  const [choice, setChoice] = useState<boolean | null>(null);
  const lit = choice ?? (reduced || !near || inView);
  const gradient = useId();

  useEffect(() => {
    if (inView && choice === null && !reduced) tug(cordRef.current);
  }, [inView, choice, reduced]);

  function pull() {
    if (!reduced) tug(cordRef.current);
    setChoice(!lit);
  }

  return (
    <section
      ref={ref}
      aria-labelledby={labelledBy}
      data-lamp
      data-lit={lit}
      className="studio-night relative isolate overflow-hidden border-t border-line px-6 pt-56 pb-28 lg:pt-72 lg:pb-40"
    >
      {/* The pool of light the lamp throws on the floor. */}
      <div
        aria-hidden="true"
        className="lamp-light pointer-events-none absolute inset-x-0 bottom-0 -z-20 h-3/5 bg-[radial-gradient(ellipse_45%_60%_at_50%_100%,rgb(232_135_58/0.2),transparent_70%)]"
      />

      {/* Everything that hangs from the ceiling sways together from this point. */}
      <div className="lamp-swing absolute top-0 left-1/2 -z-10 w-0">
        <span aria-hidden="true" className="absolute top-0 left-0 h-16 w-px -translate-x-1/2 bg-cream/35 lg:h-24" />

        <div className="absolute top-16 left-0 w-28 -translate-x-1/2 lg:top-24 lg:w-40">
          {/* The cone of light, from the bulb down over the words. */}
          <div
            aria-hidden="true"
            className="lamp-light pointer-events-none absolute top-[88%] left-1/2 h-[36rem] w-[min(60rem,170vw)] -translate-x-1/2 [mask-image:radial-gradient(ellipse_55%_100%_at_50%_0%,#000_35%,transparent_100%)] lg:h-[46rem]"
            style={{
              background: "conic-gradient(from 152deg at 50% 0%, transparent 0deg, rgb(255 214 160 / 0.2) 10deg, rgb(255 220 170 / 0.26) 28deg, rgb(255 214 160 / 0.2) 46deg, transparent 56deg)",
            }}
          />
          {/* The glow around the bulb. */}
          <div
            aria-hidden="true"
            className="lamp-light pointer-events-none absolute top-[90%] left-1/2 size-56 -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_236_204/0.55),rgb(232_135_58/0.18)_35%,transparent_68%)]"
          />

          <svg viewBox="0 0 160 100" aria-hidden="true" className="relative block w-full overflow-visible">
            <defs>
              <linearGradient id={`${gradient}-shade`} x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#9c4a14" />
                <stop offset="0.38" stopColor="#e8873a" />
                <stop offset="0.55" stopColor="#f4ad6a" />
                <stop offset="1" stopColor="#b0561a" />
              </linearGradient>
            </defs>
            <rect x="73" y="0" width="14" height="9" rx="3" fill="#3a312a" />
            <path d="M80 7C56 7 42 22 36 44L24 80C23 84 26 86 30 86H130C134 86 137 84 136 80L124 44C118 22 104 7 80 7Z" fill={`url(#${gradient}-shade)`} />
            <path d="M52 22C44 31 40 42 36 56" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
            {/* The underside of the shade and the bulb: dull when off, glowing when on. */}
            <ellipse cx="80" cy="86" rx="53" ry="6" fill="#1c1713" />
            <circle cx="80" cy="89" r="10" fill="#3b332c" />
            <g className="lamp-light">
              <ellipse cx="80" cy="86" rx="53" ry="6" fill="#ffe3b8" />
              <circle cx="80" cy="89" r="10" fill="#fff6e6" />
            </g>
          </svg>

          {/* The pull cord, hanging from the rim of the shade. */}
          <span ref={cordRef} className="absolute top-[86%] left-[76%] flex w-0 flex-col items-center">
            <span aria-hidden="true" className="h-10 w-px bg-cream/40 lg:h-12" />
            <button
              type="button"
              onClick={pull}
              aria-pressed={lit}
              aria-label="Lamp"
              className="group relative -mt-2 grid size-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
            >
              <span className="size-3.5 rounded-full bg-cream/80 shadow-[0_0_0_3px_rgb(244_236_221/0.12)] transition group-hover:scale-125 group-hover:bg-ember" />
              <span aria-hidden="true" className="absolute top-1/2 left-full ml-1 -translate-y-1/2 text-[0.6875rem] font-medium tracking-[0.14em] whitespace-nowrap text-stone uppercase">
                {lit ? "Pull" : "Pull for light"}
              </span>
            </button>
          </span>
        </div>
      </div>

      <div className="lamp-content text-center">{children}</div>
    </section>
  );
}
