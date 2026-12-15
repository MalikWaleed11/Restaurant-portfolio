import type Lenis from "lenis";

/**
 * The page's Lenis instance while smooth scrolling is on. It's off (null) on
 * phones and tablets, for visitors who prefer reduced motion, and before the
 * page has hydrated.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/**
 * Scrolls an element to the top of the screen: smoothly with Lenis, or the
 * browser's own way (gliding, unless the visitor prefers reduced motion).
 */
export function scrollToElement(el: HTMLElement) {
  if (!lenis) {
    const glide = window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    return el.scrollIntoView({ block: "start", behavior: glide ? "smooth" : "auto" });
  }
  // The page can jump natively a moment before (the browser bringing a
  // tapped button or focused field into view), and Lenis only hears about it
  // on the next scroll event. Catch up first, so the glide is measured from
  // where the page really is.
  if (!lenis.isScrolling && Math.abs(lenis.animatedScroll - lenis.actualScroll) > 1) {
    lenis.scrollTo(lenis.actualScroll, { immediate: true });
  }
  lenis.scrollTo(el);
}

/** Jumps the page straight to a scroll position, keeping Lenis in step. */
export function jumpTo(y: number) {
  if (lenis) {
    // The page may just have grown (a held section adds scroll room), and
    // Lenis only notices later; it would stop at the old bottom.
    lenis.resize();
    lenis.scrollTo(y, { immediate: true, force: true });
  } else {
    window.scrollTo({ top: y, behavior: "instant" });
  }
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
