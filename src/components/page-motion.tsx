"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { jumpTo } from "@/lib/smooth-scroll";

/**
 * Runs the page's scroll animations. Sections stay Server Components and opt
 * in with data attributes, so this is the only place that touches GSAP for
 * them:
 *
 * - `data-intro`     hero and header pieces that fade in on load (in CSS, not
 *                    here: see globals.css)
 * - `data-split`     headings whose letters fly into view
 * - `.reveal`        blocks that fade up as they enter, in staggered batches
 * - `data-parallax`  image containers whose photo drifts while scrolling
 * - `data-speed`     elements that move at a different speed (in px)
 * - `data-count`     numbers that count up from zero
 * - `data-ring`      SVG score rings that fill up to their value
 * - `data-clip`      blocks revealed with a wipe
 * - `data-stack`     cards that shrink as the next one slides over them
 * - `data-draw`      SVG paths that draw themselves
 * - `data-scrub`     text that lights up word by word as it scrolls past
 * - `data-skew`      blocks that lean with the speed of a mouse or trackpad
 *                    scroll (images with `data-clip` or `data-parallax` do
 *                    this too)
 * - `data-tilt`      blocks that tilt in 3D toward the mouse, while anything
 *                    inside marked `data-depth` floats the other way
 * - `data-hscroll`   rows of big type that slide sideways with the scroll
 *                    ("left" or "right")
 * - `data-scramble`  short labels that shuffle through random letters (or
 *                    digits, with "digits") before settling
 * - `data-timeline`  a timeline whose line fills as it scrolls up the
 *                    screen, lighting each `data-timeline-dot` it passes
 * - `data-hpin`      a section that holds still on big screens while its
 *                    `data-hpin-track` row of cards slides sideways
 * - `data-expand`    a photo that grows to fill the screen as its words
 *                    slide apart (components/expand-scene.tsx)
 *
 * On top of that, every page gets buttons that lean toward the cursor and a
 * hero that follows the mouse. Mouse and trackpad scrolling is smoothed by
 * Lenis (`smooth-scroll.tsx`), which runs on the same GSAP clock; phones
 * scroll natively.
 *
 * Everything sits inside a matchMedia check, so visitors who prefer reduced
 * motion (and anyone without JavaScript) get the finished page straight away.
 *
 * Only what shapes the page (held sections, headings split into lines) or
 * follows the mouse is set up when it opens. Everything else is set up as it
 * comes within a screen of view, so a phone isn't busy setting up the whole
 * page while it loads.
 */
export function PageMotion() {
  const progressRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, (context) => {
      const landing = keepLandingSection();

      // The steps run a few milliseconds' worth at a time, so a phone can
      // paint and respond to taps in between instead of freezing while the
      // page sets up. (The intro needs none of this: it's CSS, and is
      // already playing.)
      const steps: (() => Cleanup)[] = [];
      const cleanups: Cleanup[] = [];
      let timer = 0;
      let added = false;
      const next = () => {
        timer = 0;
        const start = performance.now();
        // Inside the context, so mm.revert() undoes what the steps made.
        context.add(() => {
          while (steps.length && performance.now() - start < 8) cleanups.push(steps.shift()!());
        });
        if (steps.length) timer = window.setTimeout(next);
        // Animations set up later still refresh in page order on a resize,
        // so a held section's extra room pushes the ones below it down.
        else if (added) ScrollTrigger.sort();
      };
      const run = (more: (() => Cleanup)[]) => {
        steps.push(...more);
        if (steps.length && !timer) timer = window.setTimeout(next);
      };

      // Everything else is set up as it comes within a screen of view, so
      // opening a page doesn't mean setting up the whole page at once.
      const { near, nearTogether, stop } = whenNear((ready) => {
        added = true;
        run(ready);
      });

      // What shapes the page (held sections) or follows the mouse is set
      // up straight away, in this order.
      run([
        landing.note,
        heroScroll,
        () => scrollProgress(progressRef.current),
        marquee,
        heroPointer,
        // Splitting can change a heading's height, so it's done now, before
        // anything is measured. Its letters are set flying later, near view.
        ...each("[data-split]", splitHeading),
        // The name at the foot of the page is a faint, decorative brand mark.
        // Its letters wait below their masks from the start, so checkers
        // like Lighthouse don't read it as body text too faint to read.
        ...each("[data-wordmark]", wordmark),
        ...each("[data-hpin]", pinnedGallery),
        ...each("[data-expand]", expandScene),
        stackedCards,
        revealOnFocus,
        velocitySkew,
        magnetic,
        remeasureOnResize,
        // Everything that shapes the page is in place, so measure the whole
        // page once, top to bottom, so the space a held section adds pushes
        // everything below it.
        () => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          landing.restore();
        },
      ]);
      near("[data-split]", flyHeading);
      near("[data-scrub]", scrubText);
      nearTogether(".reveal:not([data-scrub])", reveals);
      near("[data-parallax]", parallax);
      near("[data-speed]", speed);
      near("[data-count]", counter);
      near<SVGElement>("[data-ring]", ring);
      near("[data-clip]", clip);
      near("[data-tilt]", tilt);
      near("[data-fly]", flyIn);
      near("[data-hscroll]", sideScroll);
      near("[data-scramble]", scramble);
      near("[data-timeline]", timeline);
      near("[data-map]", mapDrawing);

      return () => {
        stop();
        clearTimeout(timer);
        cleanups.forEach((cleanup) => cleanup?.());
      };
    });

    // Layout can shift once images and fonts settle, so measure again then.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  });

  return (
    <div
      ref={progressRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-ember will-change-transform"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

type Cleanup = (() => void) | void;

/** Several cleanups as one. */
function combine(cleanups: Cleanup[]): Cleanup {
  return () => cleanups.forEach((cleanup) => cleanup?.());
}

const all = <T extends Element = HTMLElement>(selector: string) =>
  gsap.utils.toArray<T>(selector);

/** One setup step per matching element. */
const each = <T extends Element = HTMLElement>(selector: string, setup: (el: T) => Cleanup) =>
  all<T>(selector).map((el) => () => setup(el));

/**
 * Hands over setup steps for elements as they come within a screen of view
 * (above or below), each element once. `near` makes a step per element;
 * `nearTogether` makes one step for all the elements that arrive at the same
 * moment, so they can share a stagger. Cards in a row that slides sideways
 * are set up with their row, since they're off to the side, not below.
 */
function whenNear(hand: (ready: (() => Cleanup)[]) => void) {
  type Waiting = { el: Element; setup: (els: Element[]) => Cleanup; together: boolean };
  const waiting = new Map<Element, Waiting[]>();
  const watcher = new IntersectionObserver(
    (entries) => {
      const ready: (() => Cleanup)[] = [];
      const groups = new Map<Waiting["setup"], Element[]>();
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        watcher.unobserve(entry.target);
        for (const { el, setup, together } of waiting.get(entry.target) ?? []) {
          if (together) groups.set(setup, [...(groups.get(setup) ?? []), el]);
          else ready.push(() => setup([el]));
        }
        waiting.delete(entry.target);
      }
      groups.forEach((els, setup) => ready.push(() => setup(els)));
      if (ready.length) hand(ready);
    },
    { rootMargin: "100% 0px" },
  );
  const wait = <T extends Element>(selector: string, setup: (els: T[]) => Cleanup, together: boolean) => {
    for (const el of all<T>(selector)) {
      const watched = el.closest("[data-hpin-track]") ?? el;
      const list = waiting.get(watched) ?? [];
      list.push({ el, setup: setup as Waiting["setup"], together });
      waiting.set(watched, list);
      watcher.observe(watched);
    }
  };
  return {
    near: <T extends Element = HTMLElement>(selector: string, setup: (el: T) => Cleanup) =>
      wait<T>(selector, ([el]) => setup(el), false),
    nearTogether: <T extends Element = HTMLElement>(selector: string, setup: (els: T[]) => Cleanup) =>
      wait<T>(selector, setup, true),
    stop: () => watcher.disconnect(),
  };
}

/**
 * ScrollTrigger measures where everything sits once, and again only when the
 * window resizes. The page can also change height on its own: the booking
 * confirmation is much shorter than the form it replaces, and the menu
 * filters change the list's length. Measure again when that happens, or the
 * sections below would wait for a scroll position that has moved.
 */
function remeasureOnResize() {
  let height = document.body.offsetHeight;
  const refresh = gsap
    .delayedCall(0.2, () => {
      // Measuring resets the scroll position, which would cut short a scroll
      // under way (like the smooth scroll after tapping "Hire me"), so wait
      // until the page is still.
      if (ScrollTrigger.isScrolling()) refresh.restart(true);
      else ScrollTrigger.refresh();
    })
    .pause();
  const observer = new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    refresh.restart(true);
  });
  observer.observe(document.body);
  return () => {
    observer.disconnect();
    refresh.kill();
  };
}

/**
 * A page opened at a section (from a link like /#packages) has scrolled
 * there before a held section above it adds its scroll room, which would
 * push the section down out of view. So once everything is measured, put
 * the section back at the top of the screen, unless the visitor has
 * scrolled, tapped or pressed a key in the meantime.
 */
function keepLandingSection() {
  let interacted = false;
  const stop = () => {
    interacted = true;
  };
  const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  const unlisten = () => events.forEach((type) => window.removeEventListener(type, stop));
  return {
    note() {
      events.forEach((type) => window.addEventListener(type, stop, { passive: true }));
      return unlisten;
    },
    restore() {
      unlisten();
      const id = decodeURIComponent(location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target || interacted) return;
      // Where a jump to it puts it: below the header (the page's scroll padding).
      const gap = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const offset = target.getBoundingClientRect().top - gap;
      if (Math.abs(offset) > 2) jumpTo(window.scrollY + offset);
    },
  };
}

function heroScroll() {
  const hero = document.querySelector("#top");
  if (!hero) return;
  const scrub = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
  gsap.to("[data-hero-image]", { yPercent: 14, ease: "none", scrollTrigger: scrub });
  gsap.to("[data-hero-content]", { y: -90, opacity: 0.15, ease: "none", scrollTrigger: scrub });
}

function scrollProgress(bar: HTMLElement | null) {
  if (!bar) return;
  // Where the browser can tie the bar to the scroll itself, it fills it off
  // the main thread, so the page needn't redo a frame for it as you scroll.
  if (CSS.supports("animation-timeline: scroll()")) {
    bar.classList.add("scroll-progress");
    return () => bar.classList.remove("scroll-progress");
  }
  gsap.fromTo(
    bar,
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: 0.3 },
    },
  );
}

/**
 * The word strip loops on its own and speeds up (or reverses) with scrolling.
 * The browser plays the loop itself, off the main thread, so it costs nothing
 * while the page is still; scrolling only changes its speed.
 */
function marquee() {
  const rows = [...document.querySelectorAll<HTMLElement>("[data-marquee]")];
  return combine(rows.map(marqueeRow));
}

/** One strip: data-marquee="reverse" slides the other way. */
function marqueeRow(row: HTMLElement) {
  row.style.animation = "none";
  const way = row.dataset.marquee === "reverse" ? -1 : 1;

  const LAP = 40_000;
  const loop = row.animate([{ transform: "translateX(0)" }, { transform: "translateX(-50%)" }], {
    duration: LAP,
    iterations: Infinity,
  });
  // Start deep into the repeats so playing backwards never hits the start.
  loop.currentTime = LAP * 1000;

  const speed = { rate: way };
  const apply = () => {
    if (loop.playbackRate !== speed.rate) loop.playbackRate = speed.rate;
  };
  apply();
  const settle = gsap.quickTo(speed, "rate", { duration: 1.2, ease: "power2.out", onUpdate: apply });
  const trigger = ScrollTrigger.create({
    trigger: row,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => (self.isActive ? loop.play() : loop.pause()),
    onUpdate: (self) => {
      // Only scrolling changes the pace. ScrollTrigger also gets here when
      // setting up a section that has just come near makes it measure again,
      // with no speed and sometimes the wrong direction, which left the strip
      // running backwards after a flick on a phone.
      const velocity = self.getVelocity();
      if (!velocity) return;
      const direction = Math.sign(velocity);
      const boost = Math.min(Math.abs(velocity) / 250, 8);
      speed.rate = way * direction * (1 + boost);
      apply();
      settle(way * direction);
    },
  });
  return () => {
    trigger.kill();
    gsap.killTweensOf(speed);
    loop.cancel();
    row.style.animation = "";
  };
}

/**
 * The hero follows the mouse: a photo drifts the other way (it's scaled up a
 * touch so its edges never show), and a glow drifts toward the cursor.
 * Mouse and trackpad only.
 */
function heroPointer() {
  const hero = document.querySelector<HTMLElement>("#top");
  const holder = document.querySelector<HTMLElement>("[data-hero-image]");
  if (!hero || !holder) return;
  const photo = holder.matches("img, video") ? holder : holder.querySelector<HTMLElement>("img, video");
  const target = photo ?? holder;
  // A photo moves up to 1.5% of its size against the mouse; a glow, 4% with it.
  const reach = photo ? -0.03 : 0.08;

  const mm = gsap.matchMedia();
  mm.add("(hover: hover) and (pointer: fine)", () => {
    if (photo) gsap.set(photo, { scale: 1.06 });
    const x = gsap.quickTo(target, "x", { duration: 1.2, ease: "power3" });
    const y = gsap.quickTo(target, "y", { duration: 1.2, ease: "power3" });
    const move = (e: PointerEvent) => {
      const box = hero.getBoundingClientRect();
      x(((e.clientX - box.left) / box.width - 0.5) * box.width * reach);
      y(((e.clientY - box.top) / box.height - 0.5) * box.height * reach);
    };
    const reset = () => {
      x(0);
      y(0);
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", reset);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  });
  return () => mm.revert();
}

/**
 * Section headings fly in letter by letter as they scroll into view, each
 * line in its own mask. However long the heading, its letters all set off
 * within about 0.7 seconds. Once they've landed their moves are cleared, so
 * the browser isn't left tracking hundreds of letters that no longer move.
 *
 * The heading is split into lines when the page opens, since the masks can
 * change its height and the page shouldn't shift while someone scrolls. Its
 * letters are only set up to fly (`flyHeading`) as it comes within a screen
 * of view.
 */
function splitHeading(heading: HTMLElement) {
  let near = false;
  let flight: gsap.core.Tween | undefined;
  const fly = (chars: Element[]) => {
    // A resize splits the heading again into new letters, so the flight
    // moves over to them, as far along as it was.
    const time = flight?.totalTime() ?? 0;
    flight?.revert();
    flight = gsap.from(chars, {
      yPercent: 120,
      rotate: 12,
      duration: 1,
      stagger: Math.min(0.03, 0.7 / chars.length),
      ease: "power4.out",
      clearProps: "transform",
      scrollTrigger: { trigger: heading, start: "top 88%", once: true },
    });
    if (time) flight.totalTime(time);
  };
  const split = SplitText.create(heading, {
    type: "lines, words, chars",
    mask: "lines",
    linesClass: "split-line",
    autoSplit: true,
    onSplit: (self) => {
      if (near) fly(self.chars);
    },
  });
  takeOff.set(heading, () => {
    near = true;
    fly(split.chars);
  });
  return () => flight?.revert();
}

/** Each split heading's way to set its letters flying, for `flyHeading`. */
const takeOff = new WeakMap<HTMLElement, () => void>();

function flyHeading(heading: HTMLElement) {
  takeOff.get(heading)?.();
}

/**
 * Big intro text starts faint and lights up word by word as it scrolls up
 * the screen. It's fully lit by the time it's halfway up.
 *
 * "Faint" is still readable: each theme sets `--scrub-dim` to the lowest
 * opacity that keeps the text's contrast at 4.5:1. The words are plain
 * inline spans with no extra ARIA, so screen readers read the text as it is.
 */
function scrubText(el: HTMLElement) {
  const dim = Number(getComputedStyle(el).getPropertyValue("--scrub-dim")) || 0.5;
  SplitText.create(el, {
    type: "words",
    wordsClass: "split-word",
    tag: "span",
    aria: "none",
    autoSplit: true,
    onSplit: (self) =>
      gsap.fromTo(
        self.words,
        { opacity: dim },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 55%", scrub: true },
        },
      ),
  });
}

/**
 * Blocks fade up in staggered batches as they enter. Once a block is in
 * place its move is cleared, like the headings' letters.
 */
function reveals(items: HTMLElement[]) {
  gsap.set(items, { opacity: 0, y: 40 });
  ScrollTrigger.batch(items, { start: "top 90%", once: true, onEnter: showBlocks });
}

const showBlocks = (targets: Element[]) =>
  gsap.to(targets, {
    opacity: 1,
    y: 0,
    duration: 0.9,
    stagger: 0.1,
    ease: "power3.out",
    overwrite: "auto",
    clearProps: "transform",
  });

/**
 * Waiting blocks are transparent, not hidden, so keyboard and screen reader
 * users can still reach everything. If focus lands in one before it has
 * scrolled far enough to appear, it's shown straight away.
 */
function revealOnFocus() {
  const onFocus = (e: FocusEvent) => {
    const block = (e.target as Element).closest?.(".reveal");
    if (block && Number(getComputedStyle(block).opacity) < 1) showBlocks([block]);
  };
  document.addEventListener("focusin", onFocus);
  return () => document.removeEventListener("focusin", onFocus);
}

function parallax(box: HTMLElement) {
  const img = box.querySelector("img");
  if (!img) return;
  gsap.fromTo(
    img,
    { yPercent: -7, scale: 1.16 },
    {
      yPercent: 7,
      scale: 1.16,
      ease: "none",
      scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
}

function speed(el: HTMLElement) {
  const distance = Number(el.dataset.speed) || 0;
  gsap.fromTo(
    el,
    { y: distance },
    {
      y: -distance,
      ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
}

function counter(el: HTMLElement) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix ?? "";
  const value = { n: 0 };
  let shown = "";
  el.textContent = `0${suffix}`;
  gsap.to(value, {
    n: target,
    duration: 1.8,
    ease: "power2.out",
    scrollTrigger: { trigger: el, start: "top 92%", once: true },
    onUpdate: () => {
      // Only touch the page when the number changes.
      const text = `${Math.round(value.n)}${suffix}`;
      if (text !== shown) el.textContent = shown = text;
    },
  });
}

/** A score ring fills from empty up to its value (its dash length, out of 100). */
function ring(el: SVGElement) {
  gsap.from(el, {
    attr: { "stroke-dasharray": "0 100" },
    duration: 1.8,
    ease: "power2.out",
    scrollTrigger: { trigger: el, start: "top 92%", once: true },
  });
}

function clip(el: HTMLElement) {
  gsap.fromTo(
    el,
    { clipPath: "inset(100% 0% 0% 0%)" },
    {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 1.3,
      ease: "power4.inOut",
      clearProps: "clipPath",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    },
  );
  // A plain wipe for images that already zoom on hover with a CSS transition.
  const img = el.dataset.clip === "wipe" ? null : el.querySelector("img");
  if (img && !el.hasAttribute("data-parallax")) {
    gsap.from(img, {
      scale: 1.25,
      duration: 1.6,
      ease: "power3.out",
      clearProps: "scale",
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  }
}

/**
 * A block tilts toward the mouse as if on a pivot, and anything inside its
 * area marked `data-depth` drifts the other way, so the pieces seem to sit at
 * different depths. The area that tracks the mouse is the nearest
 * `data-tilt-area` (or the block itself). Mouse and trackpad only.
 */
function tilt(el: HTMLElement) {
  const area = el.closest<HTMLElement>("[data-tilt-area]") ?? el;
  const mm = gsap.matchMedia();
  mm.add("(hover: hover) and (pointer: fine)", () => {
    gsap.set(el, { transformPerspective: 1200, transformOrigin: "50% 50%" });
    const quick = (target: Element, prop: string) => gsap.quickTo(target, prop, { duration: 0.9, ease: "power3" });
    const rotateX = quick(el, "rotationX");
    const rotateY = quick(el, "rotationY");
    // Percent moves, so they add to (not replace) the pixel moves that
    // scroll animations like data-speed make.
    const depths = gsap.utils.toArray<HTMLElement>("[data-depth]", area).map((layer) => ({
      x: quick(layer, "xPercent"),
      y: quick(layer, "yPercent"),
      amount: Number(layer.dataset.depth) || 6,
    }));
    const move = (e: PointerEvent) => {
      const box = area.getBoundingClientRect();
      const px = (e.clientX - box.left) / box.width - 0.5;
      const py = (e.clientY - box.top) / box.height - 0.5;
      rotateY(px * 9);
      rotateX(py * -7);
      depths.forEach((d) => {
        d.x(px * -d.amount);
        d.y(py * -d.amount);
      });
    };
    const reset = () => {
      rotateX(0);
      rotateY(0);
      depths.forEach((d) => {
        d.x(0);
        d.y(0);
      });
    };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", reset);
    return () => {
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", reset);
    };
  });
  return () => mm.revert();
}

/**
 * A project's screens fly in as its card scrolls up: the browser window
 * swings up from far back, tipped away, and lands flat while the shadow under
 * it tightens and darkens; then the phone sweeps in from the side. It's tied
 * to the scroll, so it plays backwards on the way up. Only transforms and
 * opacity change, so it stays smooth on phones.
 */
function flyIn(area: HTMLElement) {
  const screen = area.querySelector("[data-fly-screen]");
  if (!screen) return;
  const shadow = area.querySelector("[data-fly-shadow]");
  const phone = area.querySelector("[data-fly-phone]");
  // Set once, not tweened: a from() would shrink the depth to nothing as
  // the screens land, warping them on the way.
  gsap.set(screen, { transformPerspective: 1400, transformOrigin: "50% 100%" });
  if (phone) gsap.set(phone, { transformPerspective: 900 });
  const tl = gsap.timeline({
    // A gentle ease, so most of the flight happens where it can be seen.
    defaults: { ease: "power1.out" },
    // Done before a stacking card reaches the top and sticks.
    scrollTrigger: { trigger: area, start: "top 92%", end: "top 30%", scrub: 0.6 },
  });
  tl.from(
    screen,
    { rotationX: 34, rotationY: -18, z: -260, yPercent: 24, opacity: 0.3, duration: 1 },
    0,
  );
  if (shadow) tl.from(shadow, { opacity: 0.1, scale: 1.6, duration: 1 }, 0);
  if (phone) {
    tl.from(
      phone,
      { xPercent: 130, yPercent: 25, rotationY: -40, rotation: 12, opacity: 0, duration: 0.7 },
      0.3,
    );
  }
}

/**
 * A row of big type slides sideways while it crosses the screen: "left" rows
 * travel left as the page scrolls down, "right" rows the other way. Each
 * moves by however much of it overflows the screen, so its far end has come
 * into view by the time it leaves.
 */
function sideScroll(row: HTMLElement) {
  const box = row.parentElement;
  if (!box) return;
  const overflow = () => Math.max(0, row.scrollWidth - box.clientWidth);
  const left = row.dataset.hscroll !== "right";
  gsap.fromTo(
    row,
    { x: () => (left ? 0 : -overflow()) },
    {
      x: () => (left ? -overflow() : 0),
      ease: "none",
      scrollTrigger: {
        trigger: box,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    },
  );
}

/**
 * On big screens, a row of cards slides sideways while its section holds
 * still: scrolling down moves the row left until its last card lines up with
 * the section's right edge, then the page carries on. Elsewhere (small
 * screens, reduced motion, or before this runs) the row is laid out by the
 * markup's `hpin:` classes and scrolls sideways on its own.
 */
function pinnedGallery(section: HTMLElement) {
  const track = section.querySelector<HTMLElement>("[data-hpin-track]");
  const items = track ? (Array.from(track.children) as HTMLElement[]) : [];
  const last = items.at(-1);
  if (!track || !last) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 64rem)", () => {
    track.style.overflow = "visible";
    track.scrollLeft = 0;
    // Measured from the cards' places in the row, which the slide doesn't change.
    const distance = () => Math.max(0, last.offsetLeft + last.offsetWidth - track.clientWidth);
    const slide = gsap.to(track, {
      x: () => -distance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        // Hold where the whole row is in view: a tall section once its
        // bottom reaches the bottom of the screen, a short one centred.
        start: () => (section.offsetHeight > window.innerHeight ? "bottom bottom" : "center center"),
        end: () => `+=${distance()}`,
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    // Tabbing to something on a card that's off to the side scrolls the page
    // to where that card has slid into view.
    const reveal = (event: FocusEvent) => {
      const card = items.find((item) => item.contains(event.target as Node));
      const trigger = slide.scrollTrigger;
      if (!card || !trigger || !distance()) return;
      const box = card.getBoundingClientRect();
      if (box.left >= 0 && box.right <= window.innerWidth) return;
      const reach = (card.offsetLeft + card.offsetWidth - track.clientWidth) / distance();
      jumpTo(trigger.start + gsap.utils.clamp(0, 1, reach) * (trigger.end - trigger.start));
    };
    section.addEventListener("focusin", reveal);
    return () => {
      section.removeEventListener("focusin", reveal);
      track.style.overflow = "";
    };
  });
  return () => mm.revert();
}

/**
 * While its sticky screen holds still, the scene's photo grows from a small
 * card to the full screen (zooming out a little as it does) and its two
 * words slide apart and off the edges. The last stretch holds the full photo.
 */
function expandScene(scene: HTMLElement) {
  const image = scene.querySelector<HTMLElement>("[data-expand-image]");
  const photo = image?.querySelector("img");
  const left = scene.querySelector('[data-expand-word="left"]');
  const right = scene.querySelector('[data-expand-word="right"]');
  if (!image || !photo || !left || !right) return;
  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: 0.5 },
    })
    .fromTo(image, { clipPath: "inset(30% 30% round 32px)" }, { clipPath: "inset(0% 0% round 0px)", duration: 0.75 }, 0)
    .fromTo(photo, { scale: 1.3 }, { scale: 1, duration: 0.75 }, 0)
    .to(left, { x: "-60vw", duration: 0.65, ease: "power1.in" }, 0)
    .to(right, { x: "60vw", duration: 0.65, ease: "power1.in" }, 0)
    .to({}, { duration: 0.25 });
}

/**
 * A short label shuffles through random characters, settling from left to
 * right, as it comes into view. Only a copy hidden from screen readers
 * shuffles: they read the real text, which sits beside it, the whole time.
 */
function scramble(el: HTMLElement) {
  const text = el.textContent ?? "";
  if (!text.trim()) return;
  const real = document.createElement("span");
  real.className = "sr-only";
  real.textContent = text;
  const shown = document.createElement("span");
  shown.setAttribute("aria-hidden", "true");
  shown.textContent = text;
  el.replaceChildren(real, shown);

  gsap.to(shown, {
    duration: 0.6 + text.length * 0.035,
    ease: "none",
    scrambleText: {
      text,
      chars: el.dataset.scramble === "digits" ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      speed: 0.6,
      revealDelay: 0.15,
    },
    scrollTrigger: { trigger: el, start: "top 90%", once: true },
  });
  return () => {
    el.textContent = text;
  };
}

/**
 * A timeline's line fills as it scrolls up the screen, and each step's dot
 * lights up the moment the line reaches it. The dots start dimmed here
 * rather than in the markup, so without motion everything is lit.
 */
function timeline(box: HTMLElement) {
  const fill = box.querySelector<HTMLElement>("[data-timeline-fill]");
  const line = fill?.parentElement;
  const dots = gsap.utils.toArray<HTMLElement>("[data-timeline-dot]", box);
  if (!fill || !line) return;
  // Where each dot sits along the line, from 0 (its top) to 1 (its bottom).
  // Measured on the line rather than the fill, which is scaled.
  let stops: number[] = [];
  const measure = () => {
    const { top, height } = line.getBoundingClientRect();
    stops = dots.map((dot) => {
      const rect = dot.getBoundingClientRect();
      return (rect.top + rect.height / 2 - top) / (height || 1);
    });
  };
  dots.forEach((dot) => dot.setAttribute("data-dim", ""));

  gsap.fromTo(
    fill,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: box,
        start: "top 75%",
        end: "bottom 55%",
        scrub: 0.4,
        onRefresh: measure,
      },
      onUpdate() {
        const reached = this.progress();
        dots.forEach((dot, i) => dot.toggleAttribute("data-dim", reached < stops[i] - 0.02));
      },
    },
  );
  measure();
  return () => dots.forEach((dot) => dot.removeAttribute("data-dim"));
}

/** Each card shrinks and dims as the next one slides up over it. */
function stackedCards() {
  const cards = all("[data-stack]");
  // The cards only stick on large screens, so that's the only place they stack.
  const mm = gsap.matchMedia();
  mm.add("(min-width: 1024px)", () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      const scrub = { trigger: next, start: "top bottom", end: "top 25%", scrub: true };
      gsap.to(card, { scale: 0.92, transformOrigin: "50% 0%", ease: "none", scrollTrigger: scrub });
      const shade = card.querySelector("[data-stack-shade]");
      if (shade) gsap.to(shade, { opacity: 0.7, ease: "none", scrollTrigger: scrub });
    });
  });
  return () => mm.revert();
}

function mapDrawing(map: HTMLElement) {
  const tl = gsap.timeline({ scrollTrigger: { trigger: map, start: "top 80%", once: true } });
  tl.from(map.querySelectorAll("[data-draw]"), {
    drawSVG: 0,
    duration: 1.4,
    stagger: 0.2,
    ease: "power2.inOut",
  })
    .from(map.querySelectorAll("[data-map-fade]"), { opacity: 0, duration: 0.8, stagger: 0.1 }, "-=0.6")
    .from(
      map.querySelector("[data-map-pin]"),
      { scale: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "back.out(3)" },
      "-=0.3",
    );

  // The glow around the pin pulses while the map is on screen. (It's part of
  // a drawing, so every pulse makes the browser lay the drawing out again:
  // not something to keep doing out of sight.)
  const glow = map.querySelector("[data-map-glow]");
  if (glow) {
    const pulse = gsap.fromTo(
      glow,
      { scale: 0.75, transformOrigin: "50% 50%" },
      { scale: 1.15, duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true, paused: true },
    );
    ScrollTrigger.create({
      trigger: map,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => (self.isActive ? pulse.play() : pulse.pause()),
    });
  }
}

/** The big name at the foot of the page rises in letter by letter. */
function wordmark(mark: HTMLElement) {
  SplitText.create(mark, {
    type: "chars",
    mask: "chars",
    charsClass: "split-char",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.chars, {
        yPercent: 100,
        duration: 1.2,
        stagger: 0.035,
        ease: "power4.out",
        scrollTrigger: { trigger: mark, start: "top 95%", once: true },
      }),
  });
}

/**
 * Images and cards lean a little with the speed of the scroll, then settle
 * when it stops. Wide ones lean less, so their edges never swing far.
 *
 * Mouse and trackpad only, and only what's on screen leans: restyling and
 * repainting every image on every frame of a flick is what made phones
 * stutter, and nobody sees the ones off screen.
 */
function velocitySkew() {
  const mm = gsap.matchMedia();
  mm.add("(hover: hover) and (pointer: fine)", () => {
    const items = all("[data-clip], [data-parallax], [data-skew]");
    if (!items.length) return;
    const limits = new Map<HTMLElement, number>();
    const measure = () =>
      items.forEach((el) => limits.set(el, Math.min(3, (Math.atan(16 / Math.max(el.offsetWidth, 1)) * 180) / Math.PI)));
    measure();

    const onScreen = new Set<HTMLElement>();
    const watcher = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        const el = target as HTMLElement;
        if (isIntersecting) onScreen.add(el);
        else if (onScreen.delete(el)) gsap.set(el, { skewY: 0 });
      }
    });
    items.forEach((el) => watcher.observe(el));

    // One eased value drives every element. Setting them each frame (rather
    // than a tween per element) means other animations on the same elements,
    // like the fade-up, can't cut the lean off halfway.
    const lean = { amount: 0 };
    let shown = 0;
    const apply = () => {
      // Skip changes too small to see (a thousandth of a degree or so).
      if (lean.amount === shown || (lean.amount !== 0 && Math.abs(lean.amount - shown) < 0.0005)) return;
      shown = lean.amount;
      onScreen.forEach((el) => gsap.set(el, { skewY: shown * (limits.get(el) ?? 0) }));
    };
    const setLean = gsap.quickTo(lean, "amount", { duration: 0.6, ease: "power3", onUpdate: apply });

    // Straighten up once the scroll has been still for a moment.
    const settle = gsap.delayedCall(0.15, () => setLean(0)).pause();
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        setLean(gsap.utils.clamp(-1, 1, self.getVelocity() / -2500));
        settle.restart(true);
      },
      onRefresh: measure,
    });
    return () => {
      watcher.disconnect();
      trigger.kill();
      settle.kill();
      gsap.killTweensOf(lean);
    };
  });
  return () => mm.revert();
}

/**
 * Buttons lean toward the cursor and spring back when it leaves, and the
 * arrow inside drifts a little further, so it seems to float above the
 * button. It listens on the whole page, so buttons that appear later (like
 * "Book another") join in. Mouse and trackpad only (on touch screens,
 * PointerGlow makes buttons press in and spring back).
 */
function magnetic() {
  const mm = gsap.matchMedia();
  mm.add("(hover: hover) and (pointer: fine)", () => {
    type Pull = { x: gsap.QuickToFunc; y: gsap.QuickToFunc; transition: string };
    const pulls = new Map<HTMLElement, Pull & { icon?: Pull & { el: SVGElement } }>();
    let current: HTMLElement | null = null;

    const pullOf = (el: HTMLElement) => {
      let pull = pulls.get(el);
      if (!pull) {
        pull = {
          x: gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" }),
          y: gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" }),
          transition: el.style.transitionProperty,
        };
        // The button's CSS transition would drag behind GSAP, so leave
        // movement out of it.
        el.style.transitionProperty = "color, background-color, border-color, box-shadow, opacity, translate, scale";
        const icon = el.querySelector<SVGElement>(":scope > svg");
        if (icon) {
          pull.icon = {
            el: icon,
            x: gsap.quickTo(icon, "x", { duration: 0.6, ease: "power3" }),
            y: gsap.quickTo(icon, "y", { duration: 0.6, ease: "power3" }),
            transition: icon.style.transitionProperty,
          };
          // Its hover nudge uses translate, so that can stay.
          icon.style.transitionProperty = "translate";
        }
        pulls.set(el, pull);
      }
      return pull;
    };
    const release = () => {
      if (!current) return;
      const pull = pullOf(current);
      pull.x(0);
      pull.y(0);
      pull.icon?.x(0);
      pull.icon?.y(0);
      current = null;
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".btn, [data-magnetic]");
      if (el !== current) release();
      if (!el || el.matches(":disabled")) return;
      current = el;
      const pull = pullOf(el);
      const box = el.getBoundingClientRect();
      const dx = e.clientX - box.left - box.width / 2;
      const dy = e.clientY - box.top - box.height / 2;
      pull.x(dx * 0.3);
      pull.y(dy * 0.4);
      pull.icon?.x(dx * 0.12);
      pull.icon?.y(dy * 0.18);
    };
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) release();
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onOut);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
      for (const [el, pull] of pulls) {
        gsap.killTweensOf(el, "x,y");
        gsap.set(el, { x: 0, y: 0 });
        el.style.transitionProperty = pull.transition;
        if (pull.icon) {
          gsap.killTweensOf(pull.icon.el, "x,y");
          gsap.set(pull.icon.el, { x: 0, y: 0 });
          pull.icon.el.style.transitionProperty = pull.icon.transition;
        }
      }
    };
  });
  return () => mm.revert();
}
