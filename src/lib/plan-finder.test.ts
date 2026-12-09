import { describe, expect, it } from "vitest";
import { TRIAL_GOALS } from "@/data/gym";
import { CLASSES_FOR_GOAL, recommendPlan, type Answers } from "@/lib/plan-finder";

const base: Answers = { goal: "Get stronger", frequency: "light", style: "group", experience: "some" };
const planFor = (changes: Partial<Answers>) => recommendPlan({ ...base, ...changes }).plan.id;

describe("recommendPlan", () => {
  it("suggests Coached to anyone who wants one-on-one", () => {
    expect(planFor({ style: "personal" })).toBe("coached");
    expect(planFor({ style: "personal", experience: "lots" })).toBe("coached");
  });

  it("suggests Open gym to people who train on their own and know how", () => {
    expect(planFor({ style: "solo", experience: "some" })).toBe("open");
    expect(planFor({ style: "solo", experience: "lots" })).toBe("open");
  });

  it("steers beginners who'd train alone towards coached classes", () => {
    const rec = recommendPlan({ ...base, style: "solo", experience: "new" });
    expect(rec.plan.id).toBe("unlimited");
    expect(rec.reasons[0]).toMatch(/New to lifting/);
  });

  it("suggests Unlimited for classes", () => {
    expect(planFor({ style: "group" })).toBe("unlimited");
  });

  it("works out the price per session for Unlimited", () => {
    // $89 a month at 2 days a week is about 8.7 sessions: around $10 each.
    const light = recommendPlan({ ...base, frequency: "light" });
    expect(light.perSession).toBe(10);
    expect(light.reasons.at(-1)).toMatch(/about 2 days a week, that's around \$10 a session/);
    expect(recommendPlan({ ...base, frequency: "regular" }).perSession).toBe(5);
    expect(recommendPlan({ ...base, frequency: "most" }).reasons.at(-1)).toMatch(/5 or more days/);
  });

  it("gives every goal its own reason and some classes on the timetable", () => {
    const reasons = new Set<string>();
    for (const goal of TRIAL_GOALS) {
      const rec = recommendPlan({ ...base, goal });
      reasons.add(rec.reasons[1]);
      expect(rec.classes.map((c) => c.type)).toEqual(CLASSES_FOR_GOAL[goal]);
      expect(rec.classes.every((c) => c.perWeek > 0)).toBe(true);
    }
    // Strength and muscle share a reason; the other three are their own.
    expect(reasons.size).toBe(4);
  });

  it("has a gentler note on Open gym for anyone in pain", () => {
    const rec = recommendPlan({ ...base, goal: "Move without pain", style: "solo", experience: "lots" });
    expect(rec.plan.id).toBe("open");
    expect(rec.reasons[1]).toMatch(/Mobility class/);
  });
});
