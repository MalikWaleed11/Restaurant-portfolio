"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Runs the page's scroll animations. Sections stay Server Components and opt
 * in with data attributes, so this is the only place that touches GSAP for
 * them:
 *
 * - `data-intro`     hero and header pieces that fade in on load (in CSS, not
 *                    here: see globals.css)
 * - `data-split`     headings whose lines rise into view
 * - `.reveal`        blocks that fade up as they enter, in staggered batches
 * - `data-parallax`  image containers whose photo drifts while scrolling
 * - `data-speed`     elements that move at a different speed (in px)
 * - `data-count`     numbers that count up from zero
 * - `data-ring`      SVG score rings that fill up to their value
 * - `data-clip`      blocks revealed with a wipe
 * - `data-stack`     cards that shrink as the next one slides over them
 * - `data-draw`      SVG paths that draw themselves
 * - `data-scrub`     text that lights up word by word as it scrolls past
 * - `data-skew`      blocks that lean with the speed of the scroll (images
 *                    with `data-clip` or `data-parallax` do this too)
 * - `data-tilt`      blocks that tilt in 3D toward the mouse, while anything
 *                    inside marked `data-depth` floats the other way
 * - `data-hscroll`   rows of big type that slide sideways with the scroll
 *                    ("left" or "right")
 * - `data-scramble`  short labels that shuffle through random letters (or
 *                    digits, with "digits") before settling
 * - `data-timeline`  a timeline whose line fills as it scrolls up the
 *                    screen, lighting each `data-timeline-dot` it passes
 *
 * On top of that, every page gets buttons that lean toward the cursor and a
 * hero that follows the mouse. Scrolling itself is smoothed by Lenis
 * (`smooth-scroll.tsx`), which runs on the same GSAP clock.
 *
 * Everything sits inside a matchMedia check, so visitors who prefer reduced
 * motion (and anyone without JavaScript) get the finished page straight away.
 */
export function PageMotion() {
  const progressRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(MOTION_OK, (context) => {
      // What's on screen at the start comes first. Elements get a step each.
      const steps: (() => Cleanup)[] = [
        heroScroll,
        () => scrollProgress(progressRef.current),
        marquee,
        heroPointer,
        ...each("[data-split]", splitHeading),
        ...each("[data-scrub]", scrubText),
        reveals,
        ...each("[data-parallax]", parallax),
        ...each("[data-speed]", speed),
        ...each("[data-count]", counter),
        ...each<SVGElement>("[data-ring]", ring),
        ...each("[data-clip]", clip),
        ...each("[data-tilt]", tilt),
        ...each("[data-hscroll]", sideScroll),
        ...each("[data-scramble]", scramble),
        ...each("[data-timeline]", timeline),
        stackedCards,
        mapDrawing,
        wordmark,
        velocitySkew,
        magnetic,
        remeasureOnResize,
        // Everything is in place, so measure the whole page once.
        () => ScrollTrigger.refresh(),
      ];

      // The steps run a few milliseconds' worth at a time, so a phone can
      // paint and respond to taps in between instead of freezing while the
      // page sets up. (The intro needs none of this: it's CSS, and is
      // already playing.)
      const cleanups: Cleanup[] = [];
      let timer = 0;
      const next = () => {
        const start = performance.now();
        // Inside the context, so mm.revert() undoes what the steps made.
        context.add(() => {
          while (steps.length && performance.now() - start < 8) cleanups.push(steps.shift()!());
        });
        if (steps.length) timer = window.setTimeout(next);
      };
      timer = window.setTimeout(next);

      return () => {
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
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-ember"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

type Cleanup = (() => void) | void;

const all = <T extends Element = HTMLElement>(selector: string) =>
  gsap.utils.toArray<T>(selector);

/** One setup step per matching element. */
const each = <T extends Element = HTMLElement>(selector: string, setup: (el: T) => Cleanup) =>
  all<T>(selector).map((el) => () => setup(el));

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

function heroScroll() {
  const hero = document.querySelector("#top");
  if (!hero) return;
  const scrub = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
  gsap.to("[data-hero-image]", { yPercent: 14, ease: "none", scrollTrigger: scrub });
  gsap.to("[data-hero-content]", { y: -90, opacity: 0.15, ease: "none", scrollTrigger: scrub });
}

function scrollProgress(bar: HTMLElement | null) {
  if (!bar) return;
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

/** The word strip loops on its own and speeds up (or reverses) with scrolling. */
function marquee() {
  const row = document.querySelector<HTMLElement>("[data-marquee]");
  if (!row) return;
  row.style.animation = "none";

  const loop = gsap.to(row, { xPercent: -50, ease: "none", duration: 40, repeat: -1 });
  const restore = () => {
    row.style.animation = "";
  };
  // Start deep into the repeats so playing backwards never hits the start.
  loop.totalTime(loop.duration() * 1000);

  let direction = 1;
  const settle = gsap.quickTo(loop, "timeScale", { duration: 1.2, ease: "power2.out" });
  ScrollTrigger.create({
    trigger: row,
    start: "top bottom",
    end: "bottom top",
    onToggle: (self) => (self.isActive ? loop.resume() : loop.pause()),
    onUpdate: (self) => {
      direction = self.direction;
      const boost = Math.min(Math.abs(self.getVelocity()) / 250, 8);
      loop.timeScale(direction * (1 + boost));
      settle(direction);
    },
  });
  return restore;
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

function splitHeading(heading: HTMLElement) {
  SplitText.create(heading, {
    type: "lines",
    mask: "lines",
    linesClass: "split-line",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.1,
        ease: "power4.out",
        scrollTrigger: { trigger: heading, start: "top 88%", once: true },
      }),
  });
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
 * Waiting blocks are transparent, not hidden, so keyboard and screen reader
 * users can still reach everything. If focus lands in one before it has
 * scrolled far enough to appear, it's shown straight away.
 */
function reveals() {
  const items = all(".reveal").filter((el) => !el.hasAttribute("data-scrub"));
  if (!items.length) return;
  const show = (targets: Element[]) =>
    gsap.to(targets, {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: "power3.out",
      overwrite: "auto",
    });

  gsap.set(items, { opacity: 0, y: 40 });
  ScrollTrigger.batch(items, { start: "top 90%", once: true, onEnter: show });

  const onFocus = (e: FocusEvent) => {
    const block = (e.target as Element).closest?.(".reveal");
    if (block && Number(getComputedStyle(block).opacity) < 1) show([block]);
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

function mapDrawing() {
  const map = document.querySelector("[data-map]");
  if (!map) return;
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

  const glow = map.querySelector("[data-map-glow]");
  if (glow) {
    gsap.fromTo(
      glow,
      { scale: 0.75, transformOrigin: "50% 50%" },
      { scale: 1.15, duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true },
    );
  }
}

/** The big name at the foot of the page rises in letter by letter. */
function wordmark() {
  const mark = document.querySelector<HTMLElement>("[data-wordmark]");
  if (!mark) return;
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
 */
function velocitySkew() {
  const items = all("[data-clip], [data-parallax], [data-skew]");
  if (!items.length) return;
  let limits: number[] = [];
  const measure = () => {
    limits = items.map((el) => Math.min(3, (Math.atan(16 / Math.max(el.offsetWidth, 1)) * 180) / Math.PI));
  };
  measure();
  // One eased value drives every element. Setting them each frame (rather
  // than a tween per element) means other animations on the same elements,
  // like the fade-up, can't cut the lean off halfway.
  const lean = { amount: 0 };
  const apply = () => items.forEach((el, i) => gsap.set(el, { skewY: lean.amount * limits[i] }));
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
    trigger.kill();
    settle.kill();
  };
}

/**
 * Buttons lean toward the cursor and spring back when it leaves. It listens
 * on the whole page, so buttons that appear later (like "Book another") join
 * in. Mouse and trackpad only.
 */
function magnetic() {
  const mm = gsap.matchMedia();
  mm.add("(hover: hover) and (pointer: fine)", () => {
    const pulls = new Map<HTMLElement, { x: gsap.QuickToFunc; y: gsap.QuickToFunc; transition: string }>();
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
        pulls.set(el, pull);
      }
      return pull;
    };
    const release = () => {
      if (!current) return;
      const pull = pullOf(current);
      pull.x(0);
      pull.y(0);
      current = null;
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>(".btn, [data-magnetic]");
      if (el !== current) release();
      if (!el || el.matches(":disabled")) return;
      current = el;
      const pull = pullOf(el);
      const box = el.getBoundingClientRect();
      pull.x((e.clientX - box.left - box.width / 2) * 0.3);
      pull.y((e.clientY - box.top - box.height / 2) * 0.4);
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
      }
    };
  });
  return () => mm.revert();
}
