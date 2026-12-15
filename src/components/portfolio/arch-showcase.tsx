"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** How long each project shows in the arch. */
const EACH = 4200;

/**
 * The hero's picture: my three sites on a phone, taking turns in an arch,
 * with a slow ring of what I do turning around it and two little cards
 * beside it. Decorative (the work is listed properly below), so screen
 * readers skip it. With reduced motion it holds on the first site.
 *
 * Everything here stops while it's scrolled out of sight: even animations
 * the graphics chip plays make the phone do a little work every frame.
 */
export function ArchShowcase() {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  const [inView, setInView] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const watcher = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || !inView) return;
    const timer = window.setInterval(
      () => setShown((i) => (i + 1) % projects.length),
      EACH,
    );
    return () => window.clearInterval(timer);
  }, [reduced, inView]);

  const paused = inView ? "" : "[&_*]:[animation-play-state:paused]";

  const project = projects[shown];
  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className={`relative mx-auto aspect-square w-full max-w-[34rem] ${paused}`}
    >
      {/* The ring: ticks, and words turning slowly. The whole drawing turns
          (not a part of it), so the graphics chip spins it without redrawing. */}
      <div className="absolute inset-0 will-change-transform motion-safe:animate-[spin_70s_linear_infinite]">
        <svg viewBox="0 0 200 200" className="size-full text-stone">
          <defs>
            <path
              id="arch-ring"
              d="M100,100 m-86,0 a86,86 0 1,1 172,0 a86,86 0 1,1 -172,0"
            />
          </defs>
          <g>
            {Array.from({ length: 120 }, (_, i) => (
              <line
                key={i}
                x1="100"
                y1={i % 10 === 0 ? 3 : 5}
                x2="100"
                y2="8"
                stroke="currentColor"
                strokeWidth={i % 10 === 0 ? 0.5 : 0.3}
                opacity={i % 10 === 0 ? 0.7 : 0.35}
                transform={`rotate(${i * 3} 100 100)`}
              />
            ))}
            <text className="fill-current font-mono text-[5.4px] tracking-[0.32em] uppercase">
              <textPath
                href="#arch-ring"
                textLength="535"
                lengthAdjust="spacing"
              >
                Web design ✦ Development ✦ Scroll animation ✦ Mobile-first ✦
                Fast loading ✦
              </textPath>
            </text>
          </g>
        </svg>
      </div>

      {/* The arch, with the sites taking turns in it. */}
      <div className="absolute inset-x-[19%] top-[13%] bottom-[5%] overflow-hidden rounded-t-full rounded-b-[2rem] bg-ash shadow-[0_40px_80px_-40px_rgb(0_0_0/0.45)]">
        {projects.map((p, i) => (
          <Image
            key={p.slug}
            src={p.media.poster}
            alt=""
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 22rem, 62vw"
            className={`object-cover object-top transition-opacity duration-1000 ${i === shown ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div className="absolute inset-0 rounded-[inherit] ring-1 ring-black/10 ring-inset" />
      </div>

      {/* Two little cards beside it. */}
      <p className="absolute top-[30%] left-0 flex items-center gap-2 rounded-full border border-line bg-coal px-3.5 py-2 text-xs text-cream shadow-sm sm:text-[0.8125rem]">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full rounded-full bg-thyme opacity-70 motion-safe:animate-ping" />
          <span className="relative inline-flex size-2 rounded-full bg-thyme" />
        </span>
        Open to new projects
      </p>
      <div className="absolute right-0 bottom-[24%] min-w-40 rounded-xl border border-line bg-coal px-3.5 py-2.5 shadow-sm sm:right-[-2%]">
        <p className="label flex justify-between gap-4 text-[0.5625rem] text-stone">
          Now showing
          <span className="tabular-nums">
            {String(shown + 1).padStart(2, "0")}/
            {String(projects.length).padStart(2, "0")}
          </span>
        </p>
        <p
          key={project.slug}
          className="mt-1 text-sm font-medium text-cream motion-safe:animate-rise"
        >
          {project.name}
        </p>
        <p className="text-xs text-stone">{project.kind}</p>
      </div>
    </div>
  );
}
