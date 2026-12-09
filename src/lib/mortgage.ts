/**
 * Mortgage estimates for the real estate project. Plain functions, so the
 * calculator and the unit tests share them.
 */

/** California's base property tax is 1% of the price, plus local levies. */
export const PROPERTY_TAX_RATE = 1.1;
/** A rough yearly homeowners' insurance cost, as a percentage of the price. */
export const INSURANCE_RATE = 0.3;

export const MORTGAGE_DEFAULTS = {
  price: 1_500_000,
  downPercent: 20,
  rate: 6.25,
  years: 30,
} as const;

export const MORTGAGE_LIMITS = {
  price: { min: 300_000, max: 6_000_000, step: 25_000 },
  downPercent: { min: 5, max: 50, step: 1 },
  rate: { min: 3, max: 9, step: 0.125 },
} as const;

export const TERMS = [15, 30] as const;

/**
 * Monthly principal and interest on a fixed-rate loan:
 * P × r / (1 − (1 + r)^−n), with r the monthly rate and n the number of
 * payments. At 0% it's the loan split evenly over the months.
 */
export function monthlyPayment(loan: number, annualRatePercent: number, years: number): number {
  const n = years * 12;
  if (loan <= 0 || n <= 0) return 0;
  const r = annualRatePercent / 100 / 12;
  if (r === 0) return loan / n;
  return (loan * r) / (1 - Math.pow(1 + r, -n));
}

export type MortgageInput = {
  price: number;
  downPercent: number;
  rate: number;
  years: number;
  /** Monthly homeowners' association fee, if any. */
  hoa?: number;
};

/** Everything that goes into the monthly cost of owning a home. */
export function estimateMonthly({ price, downPercent, rate, years, hoa = 0 }: MortgageInput) {
  const down = Math.round((price * downPercent) / 100);
  const loan = price - down;
  const principalInterest = monthlyPayment(loan, rate, years);
  const tax = (price * PROPERTY_TAX_RATE) / 100 / 12;
  const insurance = (price * INSURANCE_RATE) / 100 / 12;
  return {
    down,
    loan,
    principalInterest,
    tax,
    insurance,
    hoa,
    total: principalInterest + tax + insurance + hoa,
    /** Total interest over the life of the loan. */
    interest: principalInterest * years * 12 - loan,
  };
}

/** "$5,057" */
export const formatMonthly = (amount: number) => `$${Math.round(amount).toLocaleString("en-US")}`;
