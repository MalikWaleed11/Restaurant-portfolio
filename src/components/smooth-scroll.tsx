"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { scrollToElement, setLenis } from "@/lib/smooth-scroll";

/**
 * Smooth, weighted scrolling with Lenis on every page. It runs on GSAP's
 * clock, so ScrollTrigger animations move in step with it. Phones keep their
 * own native scrolling (Lenis only smooths the mouse wheel and trackpad),
 * and visitors who prefer reduced motion get plain scrolling.
 */
export function SmoothScroll() {
  useEffect(() => {
    const motionOk = window.matchMedia(MOTION_OK);
    let stop: (() => void) | undefined;

    const start = () => {
      stop?.();
      stop = motionOk.matches ? run() : undefined;
    };
    start();
    motionOk.addEventListener("change", start);
    return () => {
      motionOk.removeEventListener("change", start);
      stop?.();
    };
  }, []);

  return null;
}

function run() {
  const lenis = new Lenis({
    // A dialog scrolls on its own, natively.
    prevent: (node) => node instanceof HTMLDialogElement,
  });
  lenis.on("scroll", ScrollTrigger.update);
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  setLenis(lenis);

  // Links to a section glide there instead of jumping.
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href*='#']");
    if (!link || link.target || link.hasAttribute("download")) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;

    e.preventDefault();
    if (location.hash !== url.hash) history.pushState(null, "", url.hash);
    scrollToElement(target);
    focusWithoutScrolling(target);
  };
  document.addEventListener("click", onClick);

  return () => {
    document.removeEventListener("click", onClick);
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    setLenis(null);
    lenis.destroy();
  };
}

/**
 * A jump to a section also moves the keyboard there, so Tab carries on from
 * it (that's what makes the "Skip to content" link work). Do the same.
 */
function focusWithoutScrolling(target: HTMLElement) {
  if (!target.matches("a[href], button, input, select, textarea, [tabindex]")) {
    target.setAttribute("tabindex", "-1");
    target.setAttribute("data-scroll-target", "");
    target.addEventListener(
      "blur",
      () => {
        target.removeAttribute("tabindex");
        target.removeAttribute("data-scroll-target");
      },
      { once: true },
    );
  }
  target.focus({ preventScroll: true });
}
