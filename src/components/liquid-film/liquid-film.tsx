"use client";

import Image, { type StaticImageData } from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { approach, filmPhases, filmStep, scrollProgress } from "@/lib/liquid-film";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { createFilm, type Film } from "./renderer";
import { FILM_LOOKS, type FilmSceneName } from "./scenes";

/**
 * Pixels drawn per frame (before adapting to the device), phone and computer.
 * The liquid is soft and glossy, so a little under the screen's own
 * resolution doesn't show, and it leaves the graphics card room to keep the
 * scroll itself smooth.
 */
const PIXELS_PHONE = 200_000;
const PIXELS_COMPUTER = 600_000;
/** How long frames may take on average before the film draws fewer pixels: about 50 a second. */
const SLOW_FRAME = 1 / 50;
/** And how quick they must be before it draws more again. */
const FAST_FRAME = 1 / 57;

/**
 * The liquid film: a scene that plays as you scroll. Black liquid with the
 * site's emblem in it rises into a hand, bursts into spikes, gathers into a
 * ball and builds the site's object piece by piece, which then lights up.
 * The section is tall and the scene holds still (it's sticky) while that
 * plays, with the headline over it.
 *
 * It's drawn live by the graphics card (see shader.ts), only while it's on
 * screen, at a resolution that drops if the device struggles. With reduced
 * motion, or when the browser can't draw it, the section is one screen tall
 * and shows `poster`: a still of the finished scene.
 */
export function LiquidFilm({
  id,
  scene,
  eyebrow,
  title,
  steps,
  cta,
  poster,
  screen,
}: {
  id: string;
  scene: FilmSceneName;
  eyebrow: string;
  /** The headline (an h2). Wrap words in <em> for the accent colour. */
  title: ReactNode;
  /** The four captions that change as it plays. */
  steps: [string, string, string, string];
  cta: { href: string; label: string };
  poster: StaticImageData;
  /** The picture on the laptop's screen (portfolio only). */
  screen?: StaticImageData;
}) {
  const reduced = usePrefersReducedMotion();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const captionRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const hintRef = useRef<HTMLParagraphElement>(null);
  const stepsKey = steps.join("|");
  const screenSrc = screen?.src;

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (reduced || !section || !canvas) return;
    const captions = stepsKey.split("|");
    const look = FILM_LOOKS[scene];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const phone = window.matchMedia("(pointer: coarse)").matches;
    const budget = phone ? PIXELS_PHONE : PIXELS_COMPUTER;

    let film: Film | null = null;
    let raf = 0;
    let near = false;
    let alive = true;
    let shown = false;
    let progress = -1;
    let step = -1;
    let last = 0;
    let frame = 0;
    // Adapting to the device: a running average of the frame time. Phones
    // leave out the floor's shadow and reflection, which nearly halves the
    // work; computers do too if they struggle.
    let boost = 1;
    let quality = phone ? 0 : 1;
    let average = 1 / 60;
    let sinceChange = 0;
    const started = performance.now();

    const fail = () => {
      alive = false;
      setFailed(true);
    };

    const fit = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const scale = Math.min(dpr, Math.sqrt((budget * boost) / (w * h)));
      const width = Math.max(1, Math.round(w * scale));
      const height = Math.max(1, Math.round(h * scale));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !near || !film) return;
      raf = requestAnimationFrame(tick);
      const seconds = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;

      const status = film.status();
      if (status === "failed") return fail();
      if (status !== "ready") return;

      const rect = section.getBoundingClientRect();
      const target = scrollProgress(rect.top, rect.height, window.innerHeight);
      const moving = progress < 0 || Math.abs(target - progress) > 1e-4;
      progress = progress < 0 ? target : approach(progress, target, seconds, 10);
      // Draw only while it's on screen (the section is tall; the frame is
      // what shows), except the first frame: drawn as soon as the shader is
      // ready, it gets the graphics driver's last preparations done while the
      // page is still, rather than in the middle of a scroll.
      if (shown && (rect.bottom <= 0 || rect.top >= window.innerHeight)) return;
      // When nothing's moving, a third of the frame rate is plenty for the
      // slow ripples, and spares the battery (a hot phone slows down).
      frame++;
      if (!moving && shown && frame % 3) return;

      // Adapt the resolution to how fast frames come back while it plays
      // (frames skipped while it's still would make it look quicker than it
      // is): drop quickly when frames come late, climb back slowly.
      if (shown && moving) {
        average += (seconds - average) * 0.1;
        sinceChange += seconds;
        if (sinceChange > 0.6 && average > SLOW_FRAME && boost > 0.3) {
          boost *= 0.75;
          sinceChange = 0;
        } else if (sinceChange > 1.5 && average < FAST_FRAME && boost < 1.2) {
          boost = Math.min(1.2, boost * 1.1);
          sinceChange = 0;
        }
        quality = phone || boost < 0.6 ? 0 : 1;
      }
      fit();
      film.draw(filmPhases(progress), progress, (now - started) / 1000, quality);
      if (!shown) {
        shown = true;
        setReady(true);
      }

      const nextStep = filmStep(progress);
      if (nextStep !== step) {
        step = nextStep;
        if (numberRef.current) numberRef.current.textContent = `0${step + 1}`;
        if (captionRef.current) captionRef.current.textContent = captions[step];
      }
      if (barRef.current) barRef.current.style.transform = `scaleX(${progress})`;
      if (hintRef.current) hintRef.current.style.opacity = progress < 0.02 ? "1" : "0";
    };

    // Set up a screen ahead, so the shader has compiled by the time it shows;
    // draw only while it's around.
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (!near || !alive) return;
        if (!film) {
          film = createFilm(canvas, look, screenSrc);
          if (!film) return fail();
        }
        last = 0;
        if (!raf) raf = requestAnimationFrame(tick);
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(section);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      film?.dispose();
    };
  }, [reduced, scene, screenSrc, stepsKey]);

  const look = FILM_LOOKS[scene];
  return (
    <section
      ref={sectionRef}
      id={id}
      aria-labelledby={`${id}-title`}
      className={`relative ${failed ? "h-svh" : "h-svh motion-safe:h-[400svh]"}`}
      style={{ backgroundColor: look.bg }}
    >
      <div className="sticky top-0 h-svh overflow-clip">
        {/* The still, for reduced motion or when the browser can't draw the film. */}
        <div className={failed ? "absolute inset-0" : "absolute inset-0 hidden motion-reduce:block"}>
          <Image src={poster} alt="" fill sizes="100vw" className="object-cover" />
        </div>
        {!failed && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 size-full transition-opacity duration-1000 motion-reduce:hidden ${
              ready ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-6 pt-28 pb-24 sm:pb-8 lg:px-10 lg:pb-10">
          <div className="max-w-md lg:max-w-lg">
            <p className="text-sm font-semibold tracking-[0.2em] text-ember uppercase">{eyebrow}</p>
            <h2
              id={`${id}-title`}
              data-split
              className="mt-4 font-display text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.92] text-balance uppercase"
            >
              {title}
            </h2>
            <a href={cta.href} className="btn btn-primary mt-7">
              {cta.label}
            </a>
          </div>

          {/* Bottom right, and above it on phones: clear of the "Made by" badge on the project sites. */}
          <div aria-hidden="true" className="flex flex-col items-end gap-3 motion-reduce:hidden">
            <p className="text-sm tracking-[0.18em] text-cream/80 uppercase tabular-nums">
              <span ref={numberRef}>01</span>
              <span className="text-cream/40"> / 04</span>
              <span className="mx-3 inline-block h-px w-8 translate-y-[-0.3em] bg-cream/30" />
              <span ref={captionRef}>{steps[0]}</span>
            </p>
            <span className="relative h-px w-40 overflow-hidden bg-cream/15 sm:w-56">
              <span ref={barRef} className="absolute inset-0 origin-left scale-x-0 bg-ember" />
            </span>
          </div>
          {!reduced && !failed && (
            <p
              ref={hintRef}
              aria-hidden="true"
              className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs tracking-[0.2em] text-cream/60 uppercase transition-opacity duration-500 sm:flex lg:bottom-10"
            >
              Scroll
              <span className="inline-block h-8 w-px bg-cream/40 animate-scrollcue" />
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
