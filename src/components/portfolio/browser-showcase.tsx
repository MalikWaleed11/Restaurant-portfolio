"use client";

import Image from "next/image";
import Link from "next/link";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import cinderIcon from "@/app/work/cinder-sorrel/icon.svg";
import marlowIcon from "@/app/work/marlow-reed/icon.svg";
import voltIcon from "@/app/work/volt/icon.svg";
import { ArrowUpRightIcon } from "@/components/icons";
import { projects } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Each site's own icon, for its tab. */
const ICONS: Record<string, { src: string }> = {
  "cinder-sorrel": cinderIcon,
  volt: voltIcon,
  "marlow-reed": marlowIcon,
};

/** How long each site shows before the next tab opens on its own. */
const EACH = 5000;

/**
 * The hero's picture: a browser window with a tab for each of my sites, its
 * address bar showing where it lives, and the phone version beside it. The
 * tabs take turns on their own until someone picks one (then it stays put),
 * and wait while the pointer or keyboard focus is on the window, while it's
 * scrolled out of sight, and for visitors who prefer reduced motion.
 *
 * The tabs are real tabs (arrow keys, Home and End move between them), and
 * "Visit" opens the site that's showing.
 */
export function BrowserShowcase({ host }: { host: string }) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  const [chosen, setChosen] = useState(false);
  const [held, setHeld] = useState(false);
  const [inView, setInView] = useState(true);
  const boxRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const watcher = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (reduced || chosen || held || !inView) return;
    const timer = window.setInterval(() => setShown((i) => (i + 1) % projects.length), EACH);
    return () => window.clearInterval(timer);
  }, [reduced, chosen, held, inView]);

  const choose = (i: number, focus = false) => {
    setChosen(true);
    setShown(i);
    if (focus) tabRefs.current[i]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const last = projects.length - 1;
    const to = {
      ArrowRight: shown === last ? 0 : shown + 1,
      ArrowLeft: shown === 0 ? last : shown - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    choose(to, true);
  };

  const project = projects[shown];
  return (
    <div
      ref={boxRef}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false);
      }}
      className="relative mx-auto w-full max-w-[38rem] pb-12 pl-6 sm:pb-14 sm:pl-10"
    >
      <div className="overflow-hidden rounded-2xl border border-line bg-coal shadow-[0_40px_80px_-40px_rgb(0_0_0/0.45)]">
        {/* The window's top: three dots, then a tab per site. */}
        <div className="flex items-end gap-3 bg-ash px-3 pt-2.5">
          <span aria-hidden="true" className="mb-3.5 flex shrink-0 gap-1.5">
            <span className="size-2.5 rounded-full bg-cream/20" />
            <span className="size-2.5 rounded-full bg-cream/20" />
            <span className="size-2.5 rounded-full bg-cream/20" />
          </span>
          <div role="tablist" aria-label="My projects" onKeyDown={onKeyDown} className="flex min-w-0 flex-1 gap-1">
            {projects.map((p, i) => {
              const selected = i === shown;
              return (
                <button
                  key={p.slug}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${p.slug}`}
                  aria-selected={selected}
                  aria-controls="showcase-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => choose(i)}
                  className={`flex min-w-0 items-center gap-2 rounded-t-lg px-2.5 py-2 text-xs font-medium transition-colors sm:px-3 ${
                    selected ? "bg-coal text-cream" : "text-stone hover:text-cream"
                  }`}
                >
                  <Image src={ICONS[p.slug].src} alt="" width={14} height={14} className="size-3.5 shrink-0 rounded-[3px]" />
                  <span className="truncate sm:hidden">{p.name.split(" ")[0]}</span>
                  <span className="hidden truncate sm:inline">{p.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* The address bar: where the site really lives. */}
        <div className="flex items-center gap-2 border-b border-line bg-coal px-3 py-2">
          <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-ash px-3 py-1.5 text-xs text-stone">
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.6}>
              <rect x="3" y="7" width="10" height="7" rx="1.5" />
              <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
            </svg>
            <span className="truncate">
              {host}
              <span className="text-cream">{project.href}</span>
            </span>
          </span>
          <Link
            href={project.href}
            className="group inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-xs font-medium text-cream transition-colors hover:text-ember"
          >
            Visit<span className="sr-only"> {project.name}</span>
            <ArrowUpRightIcon className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* The page itself: the sites cross-fade into one another. */}
        <div
          role="tabpanel"
          id="showcase-panel"
          aria-labelledby={`showcase-tab-${project.slug}`}
          className="relative aspect-[16/10] bg-ink"
        >
          {projects.map((p, i) => (
            <Image
              key={p.slug}
              src={p.media.desktop}
              alt={i === shown ? p.media.desktopAlt : ""}
              aria-hidden={i === shown ? undefined : true}
              fill
              preload={i === 0}
              placeholder="blur"
              sizes="(min-width: 1024px) 36rem, 88vw"
              className={`object-cover object-top transition-opacity duration-700 ${i === shown ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
      </div>

      {/* The same site on a phone, in front of the window's corner. */}
      <div aria-hidden="true" className="absolute bottom-0 left-0 w-[26%] max-w-[9.5rem]">
        <div className="relative aspect-[9/16] overflow-hidden rounded-[1.25rem] border-[5px] border-cream bg-cream shadow-[0_30px_50px_-20px_rgb(0_0_0/0.5)]">
          {projects.map((p, i) => (
            <Image
              key={p.slug}
              src={p.media.poster}
              alt=""
              fill
              sizes="(min-width: 1024px) 9.5rem, 26vw"
              className={`object-cover object-top transition-opacity duration-700 ${i === shown ? "opacity-100" : "opacity-0"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
