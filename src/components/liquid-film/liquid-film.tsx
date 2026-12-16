"use client";

import Image, { type StaticImageData } from "next/image";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  approach,
  FILM_FRAMES,
  FILM_SIZES,
  filmFrame,
  filmFramePath,
  filmLoadOrder,
  filmStep,
  scrollProgress,
} from "@/lib/liquid-film";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { FILM_LOOKS, type FilmSceneName } from "./scenes";

/** Frames kept ready to show on either side of the current one. */
const AHEAD = 6;
/** Downloads at once. */
const PARALLEL = 6;

/**
 * The liquid film: a scene that plays as you scroll. Black liquid with the
 * site's emblem in it throws up drops that circle a big one like moons,
 * pours them back, bursts into spikes, gathers into a ball and builds the
 * site's object piece by piece, which then lights up. The section is tall
 * and the scene holds still (it's sticky) while that plays, with the
 * headline beside it (below it on tall screens).
 *
 * The frames are pictures drawn ahead of time (scripts/liquid-film), so it
 * plays smoothly on any phone: they download once the page has loaded, and
 * the page shows the one for the scroll position, blending into the next.
 * With reduced motion, data saver on, or if the frames don't arrive, the
 * section is one screen tall and shows `poster`: the finished scene.
 */
export function LiquidFilm({
  id,
  scene,
  eyebrow,
  title,
  steps,
  cta,
  poster,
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

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (reduced || !section || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    const saveData = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection?.saveData;
    if (!ctx || saveData || typeof createImageBitmap !== "function") {
      setFailed(true);
      return;
    }
    const captions = stepsKey.split("|");

    // Small frames on phones (lighter to download and to hold in memory, and
    // the screen is small), big ones on tablets and computers.
    const phone = Math.min(window.screen.width, window.screen.height) < 600;
    const size = phone ? FILM_SIZES[1] : FILM_SIZES[0];
    canvas.width = canvas.height = size;

    const files: (Blob | undefined)[] = [];
    const pictures = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    const abort = new AbortController();
    let alive = true;
    let started = false;
    let missing = 0;
    let raf = 0;
    // Whether the film is within a screen of view, and the frame it last
    // showed: a frame that arrives far from that one waits for a scroll.
    let near = false;
    let shown = -1;
    let last = 0;
    let progress = -1;
    let direction = 1;
    let drawn = "";
    let step = -1;

    const schedule = () => {
      if (!raf && alive) raf = requestAnimationFrame(tick);
    };

    // Download every frame, spread out over the film first (see filmLoadOrder).
    const download = async () => {
      const queue = filmLoadOrder(FILM_FRAMES);
      const worker = async () => {
        for (
          let i = queue.shift();
          i !== undefined && alive;
          i = queue.shift()
        ) {
          try {
            const response = await fetch(filmFramePath(scene, size, i), {
              signal: abort.signal,
            });
            if (!response.ok) throw new Error(String(response.status));
            files[i] = await response.blob();
            if (near && (shown < 0 || Math.abs(i - shown) <= AHEAD + 1))
              schedule();
          } catch {
            if (!alive) return;
            // A few lost frames just mean the neighbours stand in; many, and the still shows.
            if (++missing > 8) {
              alive = false;
              setFailed(true);
            }
          }
        }
      };
      await Promise.all(Array.from({ length: PARALLEL }, worker));
    };

    const decode = (i: number) => {
      const file = files[i];
      if (!file || pictures.has(i) || decoding.has(i) || decoding.size >= 3)
        return;
      decoding.add(i);
      createImageBitmap(file)
        .then((picture) => {
          if (alive) pictures.set(i, picture);
          else picture.close();
        })
        .catch(() => {
          files[i] = undefined;
        })
        .finally(() => {
          decoding.delete(i);
          schedule();
        });
    };

    // The nearest frame that's ready to show, looking both ways.
    const nearest = (i: number) => {
      for (let d = 0; d < FILM_FRAMES; d++) {
        if (pictures.has(i - d)) return i - d;
        if (pictures.has(i + d)) return i + d;
      }
      return -1;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive) return;
      const seconds = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      const rect = section.getBoundingClientRect();
      const target = scrollProgress(rect.top, rect.height, window.innerHeight);
      const before = progress;
      progress =
        progress < 0 ? target : approach(progress, target, seconds, 12);
      if (before >= 0 && progress !== before)
        direction = progress > before ? 1 : -1;
      const moving = Math.abs(target - progress) > 1e-4;

      const { frame, next, mix } = filmFrame(progress, FILM_FRAMES);
      shown = frame;
      // Get the frames around this one ready (more of them ahead), and let go of the rest.
      decode(frame);
      decode(next);
      for (let d = 1; d <= AHEAD; d++) {
        decode(frame + d * direction);
        if (d <= AHEAD / 2) decode(frame - d * direction);
      }
      for (const [i, picture] of pictures) {
        if (Math.abs(i - frame) > AHEAD + 2) {
          picture.close();
          pictures.delete(i);
        }
      }

      // Draw, if anything changed: this frame, blending into the next.
      const base = pictures.has(frame) ? frame : nearest(frame);
      if (base >= 0) {
        const blend =
          base === frame && next !== frame && pictures.has(next)
            ? Math.round(mix * 32) / 32
            : 0;
        const key = `${base}:${next}:${blend}`;
        if (key !== drawn) {
          drawn = key;
          ctx.globalAlpha = 1;
          ctx.drawImage(pictures.get(base)!, 0, 0, size, size);
          if (blend > 0) {
            ctx.globalAlpha = blend;
            ctx.drawImage(pictures.get(next)!, 0, 0, size, size);
          }
          setReady(true);
        }
      }

      const nextStep = filmStep(progress);
      if (nextStep !== step) {
        step = nextStep;
        if (numberRef.current) numberRef.current.textContent = `0${step + 1}`;
        if (captionRef.current) captionRef.current.textContent = captions[step];
      }
      if (barRef.current)
        barRef.current.style.transform = `scaleX(${progress})`;
      if (hintRef.current)
        hintRef.current.style.opacity = progress < 0.02 ? "1" : "0";
      // Keep going while it catches up with the scroll; then wait for the next scroll.
      if (moving) schedule();
      else last = 0;
    };

    const start = () => {
      if (started || !alive) return;
      started = true;
      void download();
    };
    // Start downloading once the page itself has loaded and the film is a
    // couple of screens away, so it never holds up anything else.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        if (document.readyState === "complete") start();
        else window.addEventListener("load", start, { once: true });
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(section);
    const nearby = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) schedule();
      },
      { rootMargin: "100% 0px" },
    );
    nearby.observe(section);
    const onScroll = () => {
      if (near) schedule();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      alive = false;
      abort.abort();
      cancelAnimationFrame(raf);
      observer.disconnect();
      nearby.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", start);
      for (const picture of pictures.values()) picture.close();
      pictures.clear();
    };
  }, [reduced, scene, stepsKey]);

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
        {/*
          The square stage: on wide screens to the right of the headline, on
          tall ones below it (wider than the screen: its edges melt into the
          page, so nothing is cut off).
        */}
        <div className="absolute bottom-0 left-1/2 aspect-square w-[min(130vw,calc(100svh-15rem))] -translate-x-1/2 landscape:top-1/2 landscape:right-0 landscape:bottom-auto landscape:left-auto landscape:w-[min(100svh,62vw)] landscape:translate-x-0 landscape:-translate-y-1/2">
          {/* The still, for reduced motion, data saver, or when the frames don't arrive. */}
          <div
            className={
              failed
                ? "absolute inset-0"
                : "absolute inset-0 hidden motion-reduce:block"
            }
          >
            <Image
              src={poster}
              alt=""
              fill
              sizes="(orientation: landscape) 62vw, 130vw"
              className="object-cover"
            />
          </div>
          {!failed && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 size-full transition-opacity duration-700 motion-reduce:hidden ${
                ready ? "opacity-100" : "opacity-0"
              }`}
            />
          )}
        </div>

        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-between px-6 pt-28 pb-24 sm:pb-8 lg:px-10 lg:pb-10">
          <div className="max-w-md lg:max-w-lg">
            <p className="text-sm font-semibold tracking-[0.2em] text-ember uppercase">
              {eyebrow}
            </p>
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
          <div
            aria-hidden="true"
            className="flex flex-col items-end gap-3 motion-reduce:hidden"
          >
            <p className="text-sm tracking-[0.18em] text-cream/80 uppercase tabular-nums">
              <span ref={numberRef}>01</span>
              <span className="text-cream/60"> / 04</span>
              <span className="mx-3 inline-block h-px w-8 translate-y-[-0.3em] bg-cream/30" />
              <span ref={captionRef}>{steps[0]}</span>
            </p>
            <span className="relative h-px w-40 overflow-hidden bg-cream/15 sm:w-56">
              <span
                ref={barRef}
                className="absolute inset-0 origin-left scale-x-0 bg-ember will-change-transform"
              />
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
