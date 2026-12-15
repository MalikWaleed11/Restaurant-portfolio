"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import cinderSorrel from "@/assets/portfolio/cinder-sorrel-desktop.jpg";
import templateBefore from "@/assets/portfolio/template-before.jpg";
import { gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

const changes = [
  {
    title: "A headline with a point of view",
    text: "“Welcome to our restaurant” tells nobody anything. A clear promise, set in type with character, does.",
  },
  {
    title: "One obvious next step",
    text: "“Click here to contact us” becomes “Reserve a table”: the one thing a diner came to do, right up front.",
  },
  {
    title: "Details that build trust",
    text: "Whether it’s open right now, a full menu with prices and booking online, instead of a box of opening hours.",
  },
];

const clamp = (n: number) => Math.min(100, Math.max(0, n));

/**
 * A before-and-after slider: a plain template homepage (a mock-up made for
 * this comparison) over the real Cinder & Sorrel homepage. Drag anywhere on
 * the picture, or use the arrow keys on the handle. The first time it comes
 * into view, the handle sweeps across once to show it moves.
 */
export function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const hint = useRef<gsap.core.Tween | null>(null);
  const touched = useRef(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = frameRef.current;
    if (reduced || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const v = { p: 50 };
        hint.current = gsap.to(v, {
          keyframes: [
            { p: 74, duration: 0.9 },
            { p: 26, duration: 1.2 },
            { p: 50, duration: 0.9 },
          ],
          ease: "power2.inOut",
          delay: 0.5,
          onUpdate: () => {
            if (!touched.current) setPos(v.p);
          },
        });
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      hint.current?.kill();
    };
  }, [reduced]);

  function takeOver() {
    touched.current = true;
    hint.current?.kill();
  }

  function follow(clientX: number) {
    const box = frameRef.current?.getBoundingClientRect();
    if (box) setPos(clamp(((clientX - box.left) / box.width) * 100));
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    takeOver();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    follow(e.clientX);
  }

  const shown = Math.round(pos);

  return (
    <section id="before-after" aria-labelledby="before-after-title" className="border-t border-line py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          id="before-after-title"
          eyebrow="Template vs. custom"
          title={
            <>
              Same restaurant. <em className="text-ember">Different story.</em>
            </>
          }
        >
          Drag the handle. On the left, the kind of template site many small
          businesses start with. On the right, the homepage I designed.
        </SectionHeading>

        <figure className="reveal mt-14">
          <div className="overflow-hidden rounded-xl border border-line bg-ink shadow-2xl shadow-black/60">
            <div className="flex items-center gap-1.5 border-b border-line bg-ash px-3 py-2 sm:px-4 sm:py-2.5" aria-hidden="true">
              <span className="size-2 rounded-full bg-cream/20 sm:size-2.5" />
              <span className="size-2 rounded-full bg-cream/20 sm:size-2.5" />
              <span className="size-2 rounded-full bg-cream/20 sm:size-2.5" />
            </div>
            <div
              ref={frameRef}
              onPointerDown={onPointerDown}
              onPointerMove={(e) => dragging && follow(e.clientX)}
              onPointerUp={() => setDragging(false)}
              onPointerCancel={() => setDragging(false)}
              className="relative aspect-[16/10] cursor-ew-resize touch-pan-y overflow-hidden select-none"
            >
              <Image
                src={cinderSorrel}
                alt="After: the real Cinder & Sorrel homepage, a full-screen photo of a dinner table under the headline “Cooked over fire, served with heart” and a Reserve a table button"
                fill
                placeholder="blur"
                sizes="(min-width: 1280px) 1200px, 100vw"
                draggable={false}
                className="object-cover"
              />
              <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                <Image
                  src={templateBefore}
                  alt="Before: a mock-up of a generic template homepage for the same restaurant, with a grey header of blue links, a photo banner reading “Welcome to Our Restaurant!” and plain boxes of text"
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1280px) 1200px, 100vw"
                  draggable={false}
                  className="object-cover"
                />
              </div>

              <span
                aria-hidden="true"
                className="absolute bottom-3 left-3 rounded-full bg-black/75 px-2.5 py-1 text-[0.7rem] font-semibold text-white transition-opacity sm:bottom-5 sm:left-5 sm:px-3 sm:py-1.5 sm:text-xs"
                style={{ opacity: pos > 18 ? 1 : 0 }}
              >
                Before · template
              </span>
              <span
                aria-hidden="true"
                className="absolute right-3 bottom-3 rounded-full bg-ember px-2.5 py-1 text-[0.7rem] font-semibold text-ink transition-opacity sm:right-5 sm:bottom-5 sm:px-3 sm:py-1.5 sm:text-xs"
                style={{ opacity: pos < 82 ? 1 : 0 }}
              >
                After · custom
              </span>

              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={shown}
                onChange={(e) => {
                  takeOver();
                  setPos(Number(e.target.value));
                }}
                aria-label="Compare the template with my design"
                aria-valuetext={`${shown}% template, ${100 - shown}% my design`}
                className="peer sr-only"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_24px_rgb(0_0_0/0.5)]"
                style={{ left: `${pos}%` }}
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute top-1/2 flex size-12 -translate-1/2 items-center justify-center rounded-full bg-white text-ink shadow-xl transition-[scale,box-shadow] duration-200 peer-focus-visible:ring-4 peer-focus-visible:ring-ember sm:size-14 ${
                  dragging ? "scale-110" : ""
                }`}
                style={{ left: `${pos}%` }}
              >
                <ChevronLeftIcon className="-mr-1" />
                <ChevronRightIcon className="-ml-1" />
              </div>
            </div>
          </div>
          <figcaption className="mt-4 text-sm leading-relaxed text-pretty text-stone">
            The template is a mock-up I made for this comparison, with the same
            photos and opening hours. The design is the real{" "}
            <Link href="/work/cinder-sorrel" className="font-medium text-cream underline underline-offset-4 hover:text-ember">
              Cinder &amp; Sorrel homepage
            </Link>
            , a demo restaurant.
          </figcaption>
        </figure>

        <ul className="mt-14 grid gap-8 sm:grid-cols-3">
          {changes.map((c) => (
            <li key={c.title} className="reveal">
              <CheckIcon className="text-xl text-ember" strokeWidth={2.2} />
              <h3 className="mt-3 font-display text-xl">{c.title}</h3>
              <p className="mt-2 leading-relaxed text-pretty text-stone">{c.text}</p>
            </li>
          ))}
        </ul>

        <Link href="/work/cinder-sorrel" className="reveal btn btn-ghost group mt-12">
          Try the restaurant site
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
