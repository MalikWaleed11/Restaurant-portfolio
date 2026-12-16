import { describe, expect, it } from "vitest";
import { KNOT_FRAMES, KNOT_LOOP_SECONDS, KNOT_SCROLL_PER_LOOP, knotFrame, knotFramePath, loopDistance, wrap } from "./hero-knot";

describe("hero knot", () => {
  it("starts on the first frame", () => {
    expect(knotFrame(0, 0, 800)).toBe(0);
  });

  it("goes round once per loop, on its own", () => {
    expect(knotFrame(KNOT_LOOP_SECONDS / 2, 0, 800)).toBe(KNOT_FRAMES / 2);
    expect(knotFrame(KNOT_LOOP_SECONDS, 0, 800)).toBe(0);
    expect(knotFrame(KNOT_LOOP_SECONDS * 3.25, 0, 800)).toBe(KNOT_FRAMES / 4);
  });

  it("turns further as the page scrolls", () => {
    const loop = 800 * KNOT_SCROLL_PER_LOOP;
    expect(knotFrame(0, loop / 4, 800)).toBe(KNOT_FRAMES / 4);
    expect(knotFrame(0, loop, 800)).toBe(0);
    // Turning and scrolling add up.
    expect(knotFrame(KNOT_LOOP_SECONDS / 4, loop / 4, 800)).toBe(KNOT_FRAMES / 2);
  });

  it("ignores the overscroll above the top of the page", () => {
    expect(knotFrame(0, -120, 800)).toBe(0);
  });

  it("always gives a frame that exists", () => {
    for (let s = 0; s < 40; s += 0.37) {
      const frame = knotFrame(s, s * 97, 700);
      expect(frame).toBeGreaterThanOrEqual(0);
      expect(frame).toBeLessThan(KNOT_FRAMES);
      expect(Number.isInteger(frame)).toBe(true);
    }
  });

  it("counts frames round the loop", () => {
    expect(wrap(-1, 48)).toBe(47);
    expect(wrap(49, 48)).toBe(1);
    expect(loopDistance(1, 47, 48)).toBe(2);
    expect(loopDistance(10, 14, 48)).toBe(4);
  });

  it("points at the drawn frames", () => {
    expect(knotFramePath(800, 7)).toBe("/orb/v1/800/007.webp");
  });
});
