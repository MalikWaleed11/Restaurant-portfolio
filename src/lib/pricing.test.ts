import { describe, expect, it } from "vitest";
import { plans } from "@/data/gym";
import { formatDollars, priceFor } from "@/lib/pricing";

describe("priceFor", () => {
  it("charges the list price monthly", () => {
    expect(priceFor(89, "monthly")).toEqual({ perMonth: 89, total: 89, saving: 0 });
  });

  it.each([
    [49, 41, 490, 98],
    [89, 74, 890, 178],
    [219, 183, 2190, 438],
  ])("gives two months free yearly on $%i", (monthly, perMonth, total, saving) => {
    expect(priceFor(monthly, "yearly")).toEqual({ perMonth, total, saving });
  });

  it("is always cheaper per month yearly", () => {
    for (const plan of plans) {
      expect(priceFor(plan.monthly, "yearly").perMonth).toBeLessThan(plan.monthly);
    }
  });
});

describe("formatDollars", () => {
  it("formats whole dollars with separators", () => {
    expect(formatDollars(49)).toBe("$49");
    expect(formatDollars(2190)).toBe("$2,190");
  });
});
