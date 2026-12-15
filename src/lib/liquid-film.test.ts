import { describe, expect, it } from "vitest";
import { approach, FILM_STEP_STARTS, filmFrame, filmLoadOrder, filmPhases, filmStep, scrollProgress, smoothstep } from "./liquid-film";

describe("smoothstep", () => {
  it("runs from 0 to 1 between its edges", () => {
    expect(smoothstep(0.2, 0.4, 0)).toBe(0);
    expect(smoothstep(0.2, 0.4, 0.3)).toBeCloseTo(0.5);
    expect(smoothstep(0.2, 0.4, 1)).toBe(1);
  });
});

describe("filmPhases", () => {
  it("starts with the emblem in a still puddle", () => {
    expect(filmPhases(0)).toEqual({ emblem: 1, rise: 0, swirl: 0, merge: 0, spikes: 0, gather: 0, build: 0, finish: 0 });
  });

  it("ends with the object built and lit", () => {
    const end = filmPhases(1);
    expect(end).toMatchObject({ emblem: 0, merge: 1, spikes: 0, gather: 1, build: 1, finish: 1 });
  });

  it("raises the drops, pours them back, then bursts into spikes", () => {
    expect(filmPhases(0.27)).toMatchObject({ rise: 1, merge: 0, spikes: 0 });
    expect(filmPhases(0.5)).toMatchObject({ merge: 1, spikes: 1 });
  });

  it("keeps the drops circling the whole time they're up", () => {
    let last = -1;
    for (let p = 0.1; p <= 0.43; p += 0.01) {
      const { swirl } = filmPhases(p);
      expect(swirl).toBeGreaterThanOrEqual(last);
      last = swirl;
    }
    expect(filmPhases(0.3).swirl).toBeGreaterThan(0.3);
    expect(filmPhases(0.3).swirl).toBeLessThan(1);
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

describe("filmFrame", () => {
  it("picks the frame for the scroll, and how far it is toward the next", () => {
    expect(filmFrame(0, 97)).toEqual({ frame: 0, next: 1, mix: 0 });
    expect(filmFrame(1, 97)).toEqual({ frame: 96, next: 96, mix: 0 });
    const half = filmFrame(0.5 / 96, 97);
    expect(half.frame).toBe(0);
    expect(half.next).toBe(1);
    expect(half.mix).toBeCloseTo(0.5);
  });

  it("stays inside the frames, even past the ends", () => {
    expect(filmFrame(-0.2, 10)).toEqual({ frame: 0, next: 1, mix: 0 });
    expect(filmFrame(1.4, 10)).toEqual({ frame: 9, next: 9, mix: 0 });
  });
});

describe("filmLoadOrder", () => {
  it("gets every frame once", () => {
    const order = filmLoadOrder(97);
    expect(order).toHaveLength(97);
    expect(new Set(order).size).toBe(97);
  });

  it("starts with the ends, then spreads out before filling in", () => {
    const order = filmLoadOrder(97);
    expect(order.slice(0, 2)).toEqual([0, 96]);
    expect(order.slice(2, 9)).toEqual([16, 32, 48, 64, 80, 8, 24]);
  });

  it("copes with counts that don't split evenly", () => {
    expect([...filmLoadOrder(5)].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
    expect(filmLoadOrder(1)).toEqual([0]);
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
