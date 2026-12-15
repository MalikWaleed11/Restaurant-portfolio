/*
 * The timing of the liquid film (components/liquid-film): how far each stage
 * has got at a given point of the scroll. The film plays as the visitor
 * scrolls through its section, from 0 (top) to 1 (bottom):
 *
 *   puddle with the site's emblem → the emblem sinks → drops rise out of
 *   the pool and circle a big drop like moons → they pour back in → spikes
 *   burst out → the liquid gathers into a ball → the object builds itself,
 *   piece by piece → it comes alive (lights on).
 *
 * The frames are drawn ahead of time from these (scripts/liquid-film), and
 * the page picks the frame for the scroll position. Kept apart so it can be
 * tested.
 */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** 0 before `a`, 1 after `b`, and a smooth S-curve between (like GLSL's). */
export function smoothstep(a: number, b: number, x: number) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

/** How far along each stage is, each from 0 to 1. */
export type FilmPhases = {
  /** The emblem standing in the puddle (1), sunk out of sight (0). */
  emblem: number;
  /** The drops: risen out of the pool (1) or still in it (0). */
  rise: number;
  /** How far the drops have circled (0 to 1). */
  swirl: number;
  /** The drops pouring back into the pool: all in (1) or still up (0). */
  merge: number;
  /** The spikes: out (1) or in (0). */
  spikes: number;
  /** The liquid pulled together into a floating ball. */
  gather: number;
  /** The object building itself out of the ball. */
  build: number;
  /** The finishing touch: the screen, lights or glow coming on. */
  finish: number;
};

export function filmPhases(progress: number): FilmPhases {
  const p = clamp01(progress);
  return {
    emblem: 1 - smoothstep(0.05, 0.15, p),
    rise: smoothstep(0.1, 0.25, p),
    swirl: smoothstep(0.1, 0.43, p),
    merge: smoothstep(0.32, 0.42, p),
    spikes: smoothstep(0.39, 0.48, p) * (1 - smoothstep(0.53, 0.61, p)),
    gather: smoothstep(0.5, 0.6, p),
    build: smoothstep(0.58, 0.86, p),
    finish: smoothstep(0.85, 0.96, p),
  };
}

/** How many frames each film has, spread evenly over the scroll. */
export const FILM_FRAMES = 97;

/**
 * The frames come in these sizes (square, in pixels): the big ones for
 * computers and tablets, the small ones for phones.
 */
export const FILM_SIZES = [1080, 720] as const;

/**
 * Where a frame is (in public/). The number in the path changes whenever the
 * frames are drawn again, so browsers can keep them for good.
 */
export function filmFramePath(scene: string, size: number, frame: number) {
  return `/film/v1/${scene}/${size}/${String(frame).padStart(3, "0")}.webp`;
}

/**
 * Which of `count` frames (spread evenly over the film) shows at this point
 * of the scroll, the one after it, and how far it is toward that one (0 to
 * 1), for blending the two.
 */
export function filmFrame(progress: number, count: number) {
  const last = Math.max(0, count - 1);
  const at = clamp01(progress) * last;
  const frame = Math.min(last, Math.floor(at));
  return { frame, next: Math.min(last, frame + 1), mix: frame === last ? 0 : at - frame };
}

/**
 * The order to download `count` frames in: a few spread over the whole film
 * first, then the gaps between them, halving each time. So the whole film
 * plays early on (jumpier at first), and gets smoother as the rest arrive.
 */
export function filmLoadOrder(count: number) {
  const order: number[] = [];
  const seen = new Set<number>();
  const add = (i: number) => {
    if (i < count && !seen.has(i)) {
      seen.add(i);
      order.push(i);
    }
  };
  add(0);
  add(count - 1);
  for (let step = 16; step >= 1; step /= 2) for (let i = 0; i < count; i += step) add(i);
  return order;
}

/** Where each of the four captions takes over, as a share of the scroll. */
export const FILM_STEP_STARTS = [0, 0.36, 0.56, 0.85] as const;

/** Which caption (0 to 3) is showing at this point of the scroll. */
export function filmStep(progress: number) {
  let step = 0;
  FILM_STEP_STARTS.forEach((start, i) => {
    if (progress >= start) step = i;
  });
  return step;
}

/**
 * How far the visitor has scrolled through a section that's `height` tall,
 * whose top is `top` pixels below the top of a `viewport`-tall screen: 0 while
 * its top is at or below the top of the screen, 1 once its bottom reaches the
 * bottom of the screen.
 */
export function scrollProgress(top: number, height: number, viewport: number) {
  const room = height - viewport;
  if (room <= 0) return top <= 0 ? 1 : 0;
  return clamp01(-top / room);
}

/**
 * Moves `current` toward `target`, covering most of the gap in about
 * 1/`rate` seconds whatever the frame rate, and lands on it once close.
 */
export function approach(current: number, target: number, seconds: number, rate = 9) {
  const next = target + (current - target) * Math.exp(-rate * Math.max(0, seconds));
  return Math.abs(next - target) < 1e-4 ? target : next;
}
