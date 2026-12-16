/*
 * The glossy knot in the homepage's top section (components/portfolio/
 * hero-knot.tsx). It turns on its own, and faster as the page scrolls. Its
 * frames are drawn ahead of time (scripts/hero-knot): one loop of
 * KNOT_FRAMES pictures, after which it looks just as it started, so they
 * play round and round. Kept apart so it can be tested.
 */

/** How many frames one loop has. */
export const KNOT_FRAMES = 48;

/** The frames come in these sizes (square, in pixels): big for computers and tablets, small for phones. */
export const KNOT_SIZES = [800, 480] as const;

/** Seconds one loop takes on its own. */
export const KNOT_LOOP_SECONDS = 9;

/** How far the page scrolls, in screen heights, for one more loop. */
export const KNOT_SCROLL_PER_LOOP = 0.9;

/**
 * Where a frame is (in public/). The number in the path changes whenever the
 * frames are drawn again, so browsers can keep them for good.
 */
export function knotFramePath(size: number, frame: number) {
  return `/orb/v1/${size}/${String(frame).padStart(3, "0")}.webp`;
}

/** `i` brought into 0 to `count` - 1, counting round (so -1 is the last). */
export function wrap(i: number, count: number) {
  return ((i % count) + count) % count;
}

/** How many frames apart `a` and `b` are, the short way round. */
export function loopDistance(a: number, b: number, count: number) {
  const d = Math.abs(wrap(a, count) - wrap(b, count));
  return Math.min(d, count - d);
}

/**
 * Which frame shows after `seconds` of turning on its own, with the page
 * scrolled `scrolled` pixels down a `viewport`-tall screen.
 */
export function knotFrame(seconds: number, scrolled: number, viewport: number) {
  const loops = seconds / KNOT_LOOP_SECONDS + Math.max(0, scrolled) / (Math.max(1, viewport) * KNOT_SCROLL_PER_LOOP);
  return Math.floor((loops - Math.floor(loops)) * KNOT_FRAMES) % KNOT_FRAMES;
}
