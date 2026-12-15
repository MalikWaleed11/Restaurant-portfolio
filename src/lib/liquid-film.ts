/*
 * The timing of the liquid film (components/liquid-film): how far each stage
 * has got at a given point of the scroll. The film plays as the visitor
 * scrolls through its section, from 0 (top) to 1 (bottom):
 *
 *   puddle with the site's emblem → the emblem sinks → a liquid hand rises
 *   and sinks back → spikes burst out → the liquid gathers into a ball →
 *   the object builds itself, piece by piece → it comes alive (lights on).
 *
 * Kept apart from the WebGL code so it can be tested.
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
  /** The hand: risen (1) or under the surface (0). */
  hand: number;
  /** The hand's fingers: spread (1) or curled (0). */
  open: number;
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
    hand: smoothstep(0.1, 0.24, p) * (1 - smoothstep(0.31, 0.41, p)),
    open: smoothstep(0.16, 0.28, p),
    spikes: smoothstep(0.39, 0.48, p) * (1 - smoothstep(0.53, 0.61, p)),
    gather: smoothstep(0.5, 0.6, p),
    build: smoothstep(0.58, 0.86, p),
    finish: smoothstep(0.85, 0.96, p),
  };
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
