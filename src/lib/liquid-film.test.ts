import { describe, expect, it } from "vitest";
import { approach, FILM_STEP_STARTS, filmPhases, filmStep, scrollProgress, smoothstep } from "./liquid-film";

describe("smoothstep", () => {
  it("runs from 0 to 1 between its edges", () => {
    expect(smoothstep(0.2, 0.4, 0)).toBe(0);
    expect(smoothstep(0.2, 0.4, 0.3)).toBeCloseTo(0.5);
    expect(smoothstep(0.2, 0.4, 1)).toBe(1);
  });
});

describe("filmPhases", () => {
  it("starts with the emblem in a still puddle", () => {
    expect(filmPhases(0)).toEqual({ emblem: 1, hand: 0, open: 0, spikes: 0, gather: 0, build: 0, finish: 0 });
  });

  it("ends with the object built and lit", () => {
    const end = filmPhases(1);
    expect(end).toMatchObject({ emblem: 0, hand: 0, spikes: 0, gather: 1, build: 1, finish: 1 });
  });

  it("raises the hand, then the spikes, one after the other", () => {
    expect(filmPhases(0.27).hand).toBe(1);
    expect(filmPhases(0.27).spikes).toBe(0);
    expect(filmPhases(0.5).spikes).toBe(1);
    expect(filmPhases(0.5).hand).toBe(0);
  });

  it("only starts building once the spikes are going back in", () => {
    for (let p = 0; p <= 1; p += 0.01) {
      const { build, spikes } = filmPhases(p);
      if (build > 0) expect(spikes).toBeLessThan(1);
    }
  });

  it("keeps every stage between 0 and 1, even past the ends", () => {
    for (const p of [-1, -0.1, 0.33, 0.77, 1.2, 5]) {
      for (const value of Object.values(filmPhases(p))) {
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe("filmStep", () => {
  it("moves through the four captions in order", () => {
    expect(filmStep(0)).toBe(0);
    expect(filmStep(0.35)).toBe(0);
    expect(filmStep(FILM_STEP_STARTS[1])).toBe(1);
    expect(filmStep(0.7)).toBe(2);
    expect(filmStep(1)).toBe(3);
  });
});

describe("scrollProgress", () => {
  it("is 0 until the section reaches the top of the screen", () => {
    expect(scrollProgress(300, 4000, 800)).toBe(0);
    expect(scrollProgress(0, 4000, 800)).toBe(0);
  });

  it("counts the scroll through the section", () => {
    expect(scrollProgress(-1600, 4000, 800)).toBe(0.5);
    expect(scrollProgress(-3200, 4000, 800)).toBe(1);
    expect(scrollProgress(-5000, 4000, 800)).toBe(1);
  });

  it("copes with a section no taller than the screen", () => {
    expect(scrollProgress(10, 800, 800)).toBe(0);
    expect(scrollProgress(-10, 800, 800)).toBe(1);
  });
});

describe("approach", () => {
  it("closes most of the gap in a few frames and lands on the target", () => {
    let value = 0;
    for (let frame = 0; frame < 10; frame++) value = approach(value, 1, 1 / 60);
    expect(value).toBeGreaterThan(0.7);
    for (let frame = 0; frame < 200; frame++) value = approach(value, 1, 1 / 60);
    expect(value).toBe(1);
  });

  it("moves as far in one long frame as in many short ones", () => {
    let short = 0;
    for (let frame = 0; frame < 6; frame++) short = approach(short, 1, 1 / 60);
    expect(approach(0, 1, 6 / 60)).toBeCloseTo(short, 6);
  });
});
