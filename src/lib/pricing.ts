export type Billing = "monthly" | "yearly";

/** Paying for a year up front gets this many months free. */
export const FREE_MONTHS_YEARLY = 2;

/**
 * What a plan costs on each kind of billing. Yearly members pay for ten
 * months and get twelve; the per-month figure is rounded to whole dollars
 * for display, while `total` is exact.
 */
export function priceFor(monthly: number, billing: Billing) {
  if (billing === "monthly") return { perMonth: monthly, total: monthly, saving: 0 };
  const total = monthly * (12 - FREE_MONTHS_YEARLY);
  return { perMonth: Math.round(total / 12), total, saving: monthly * 12 - total };
}

export const formatDollars = (amount: number) =>
  `$${amount.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
