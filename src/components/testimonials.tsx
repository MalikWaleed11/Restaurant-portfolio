"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeftIcon, ChevronRightIcon, QuoteIcon } from "@/components/icons";
import { testimonials } from "@/data/content";

const AUTOPLAY_MS = 7000;

function subscribeToMotionPreference(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const autoplay = !paused && !reducedMotion;

  useEffect(() => {
    if (!autoplay) return;
    const timer = setTimeout(
      () => setIndex((i) => (i + 1) % testimonials.length),
      AUTOPLAY_MS,
    );
    return () => clearTimeout(timer);
  }, [autoplay, index]);

  const go = (i: number) =>
    setIndex((i + testimonials.length) % testimonials.length);

  return (
    <section
      aria-labelledby="testimonials-title"
      aria-roledescription="carousel"
      className="border-y border-line bg-coal py-24 lg:py-32"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
    >
      <div className="mx-auto max-w-4xl px-6 text-center lg:px-10">
        <p className="eyebrow">Kind words</p>
        <h2 id="testimonials-title" className="sr-only">
          What our guests say
        </h2>
        <QuoteIcon className="mx-auto mt-8 text-5xl text-ember" />

        <div className="mt-8 grid" aria-live={autoplay ? "off" : "polite"}>
          {testimonials.map((t, i) => (
            <figure
              key={t.name}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${testimonials.length}`}
              aria-hidden={i !== index}
              inert={i !== index}
              className={`col-start-1 row-start-1 transition-all duration-700 ${
                i === index ? "opacity-100" : "translate-y-4 opacity-0"
              }`}
            >
              <blockquote className="font-display text-2xl leading-snug font-light text-balance sm:text-4xl">
                {t.quote}
              </blockquote>
              <figcaption className="mt-8">
                <span className="font-semibold">{t.name}</span>
                <span className="text-stone"> — {t.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-12 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous review"
            className="grid size-11 place-items-center rounded-full border border-line text-xl transition hover:border-ember hover:text-ember"
          >
            <ChevronLeftIcon />
          </button>
          <div className="flex">
            {testimonials.map((t, i) => (
              <button
                key={t.name}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show review ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className="group p-2"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-500 ${
                    i === index ? "w-8 bg-ember" : "w-2 bg-cream/25 group-hover:bg-cream/50"
                  }`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next review"
            className="grid size-11 place-items-center rounded-full border border-line text-xl transition hover:border-ember hover:text-ember"
          >
            <ChevronRightIcon />
          </button>
        </div>
        <p className="mt-6 text-xs text-stone/70">
          Sample reviews for a fictional restaurant.
        </p>
      </div>
    </section>
  );
}
