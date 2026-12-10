import { describe, expect, it } from "vitest";
import { listings } from "@/data/realty";
import { estimateValue, SQFT_MAX } from "@/lib/valuation";

describe("estimateValue", () => {
  it("prices from similar homes in the same neighborhood", () => {
    // La Jolla houses: $1,017 and $1,175 a sq ft, so a median of $1,096.
    const v = estimateValue({ area: "la-jolla", type: "house", sqft: 3000, condition: "good" }, listings)!;
    expect(v.perSqft).toBe(1096);
    expect(v.count).toBe(2);
    expect(v.basis).toBe("2 houses we're selling in La Jolla");
    // $3.29M in the middle, 7% either side, to the nearest $10K.
    expect(v.low).toBe(3_060_000);
    expect(v.high).toBe(3_520_000);
  });

  it("adjusts for condition", () => {
    const at = (condition: "needs-work" | "good" | "updated") =>
      estimateValue({ area: "encinitas", type: "house", sqft: 2500, condition }, listings)!;
    expect(at("needs-work").low).toBeLessThan(at("good").low);
    expect(at("updated").high).toBeGreaterThan(at("good").high);
  });

  it("widens to the same kind of home elsewhere when there's none nearby", () => {
    const v = estimateValue({ area: "la-jolla", type: "condo", sqft: 1000, condition: "good" }, listings)!;
    expect(v.basis).toBe("2 condos we're selling across San Diego");
    expect(v.count).toBe(2);
  });

  it("says when it's based on a single home", () => {
    const v = estimateValue({ area: "north-park", type: "townhouse", sqft: 1800, condition: "good" }, listings)!;
    expect(v.basis).toBe("1 townhouse we're selling in North Park");
  });

  it("rounds smaller figures to the nearest $5K", () => {
    const v = estimateValue({ area: "north-park", type: "condo", sqft: 800, condition: "good" }, listings)!;
    expect(v.low % 5000).toBe(0);
    expect(v.low).toBeLessThan(1_000_000);
  });

  it("keeps the size within sensible limits", () => {
    const huge = estimateValue({ area: "point-loma", type: "house", sqft: 99_999, condition: "good" }, listings)!;
    const max = estimateValue({ area: "point-loma", type: "house", sqft: SQFT_MAX, condition: "good" }, listings)!;
    expect(huge).toEqual(max);
  });

  it("returns nothing when there's nothing to compare with", () => {
    expect(estimateValue({ area: "la-jolla", type: "house", sqft: 2000, condition: "good" }, [])).toBeNull();
  });
});
