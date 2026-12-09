import { describe, expect, it } from "vitest";
import { estimateMonthly, formatMonthly, monthlyPayment } from "@/lib/mortgage";

describe("monthlyPayment", () => {
  it("matches the standard amortization formula", () => {
    // $800,000 at 6.5% over 30 years is $5,056.54 a month.
    expect(monthlyPayment(800_000, 6.5, 30)).toBeCloseTo(5056.54, 1);
    // $400,000 at 5% over 15 years is $3,163.17 a month.
    expect(monthlyPayment(400_000, 5, 15)).toBeCloseTo(3163.17, 1);
  });

  it("splits the loan evenly at 0%", () => {
    expect(monthlyPayment(360_000, 0, 30)).toBe(1000);
  });

  it("is zero with nothing borrowed", () => {
    expect(monthlyPayment(0, 6, 30)).toBe(0);
  });

  it("costs more a month but less overall over 15 years", () => {
    const short = monthlyPayment(500_000, 6, 15);
    const long = monthlyPayment(500_000, 6, 30);
    expect(short).toBeGreaterThan(long);
    expect(short * 180).toBeLessThan(long * 360);
  });
});

describe("estimateMonthly", () => {
  it("adds tax, insurance and HOA to the loan payment", () => {
    const e = estimateMonthly({ price: 1_000_000, downPercent: 20, rate: 6.5, years: 30, hoa: 300 });
    expect(e.down).toBe(200_000);
    expect(e.loan).toBe(800_000);
    expect(e.principalInterest).toBeCloseTo(5056.54, 1);
    expect(e.tax).toBeCloseTo(916.67, 1); // 1.1% a year
    expect(e.insurance).toBeCloseTo(250, 5); // 0.3% a year
    expect(e.total).toBeCloseTo(5056.54 + 916.67 + 250 + 300, 0);
    expect(e.interest).toBeCloseTo(5056.54 * 360 - 800_000, -1);
  });

  it("borrows less with a bigger down payment", () => {
    const small = estimateMonthly({ price: 1_000_000, downPercent: 10, rate: 6, years: 30 });
    const big = estimateMonthly({ price: 1_000_000, downPercent: 40, rate: 6, years: 30 });
    expect(big.loan).toBe(600_000);
    expect(big.total).toBeLessThan(small.total);
  });

  it("formats whole dollars", () => {
    expect(formatMonthly(5056.54)).toBe("$5,057");
  });
});
