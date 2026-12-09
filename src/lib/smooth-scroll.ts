import type Lenis from "lenis";

/**
 * The page's Lenis instance while smooth scrolling is on. It's off (null) for
 * visitors who prefer reduced motion, and before the page has hydrated.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Scrolls an element to the top of the screen: smoothly with Lenis, or the browser's way. */
export function scrollToElement(el: HTMLElement) {
  if (lenis) lenis.scrollTo(el);
  else el.scrollIntoView({ block: "start" });
}

/** Freezes the page behind a full-screen menu. */
export function lockScroll() {
  document.body.style.overflow = "hidden";
  lenis?.lock();
}

export function unlockScroll() {
  document.body.style.overflow = "";
  lenis?.unlock();
}
