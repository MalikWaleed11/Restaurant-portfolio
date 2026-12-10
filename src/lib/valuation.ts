import { areas, homeTypes, type AreaId, type HomeType, type Listing } from "@/data/realty";

/*
 * "What's my home worth?" A quick estimate from the homes the agency is
 * selling: the typical price per square foot of similar homes nearby, times
 * the size, adjusted for condition. It's a starting point, and the page says
 * so: a real valuation needs someone to walk through the home.
 */

export const CONDITIONS = [
  { id: "needs-work", label: "Needs work", factor: 0.88 },
  { id: "good", label: "Good", factor: 1 },
  { id: "updated", label: "Updated", factor: 1.08 },
] as const;
export type Condition = (typeof CONDITIONS)[number]["id"];

export const SQFT_MIN = 500;
export const SQFT_MAX = 6000;
/** The range either side of the middle figure. */
export const SPREAD = 0.07;

export type ValuationInput = { area: AreaId; type: HomeType; sqft: number; condition: Condition };

export type Valuation = {
  low: number;
  high: number;
  /** Typical price per square foot of the homes it's based on. */
  perSqft: number;
  /** How many homes it's based on, and which ones, in words. */
  count: number;
  basis: string;
};

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

const typeName = (type: HomeType, count: number) => {
  const name = homeTypes[type].toLowerCase();
  return count === 1 ? name : `${name}s`;
};

/**
 * Compares with the same kind of home in the same neighborhood. If there are
 * none, it widens to the same kind of home anywhere, then to any home in the
 * neighborhood, and the explanation says which.
 */
export function estimateValue(input: ValuationInput, homes: readonly Listing[]): Valuation | null {
  const sqft = Math.min(SQFT_MAX, Math.max(SQFT_MIN, Math.round(input.sqft)));
  const area = areas[input.area].name;

  const options: [Listing[], (n: number) => string][] = [
    [
      homes.filter((h) => h.area === input.area && h.type === input.type),
      (n) => `${n} ${typeName(input.type, n)} we're selling in ${area}`,
    ],
    [
      homes.filter((h) => h.type === input.type),
      (n) => `${n} ${typeName(input.type, n)} we're selling across San Diego`,
    ],
    [homes.filter((h) => h.area === input.area), (n) => `${n} ${n === 1 ? "home" : "homes"} we're selling in ${area}`],
  ];
  const match = options.find(([found]) => found.length > 0);
  if (!match) return null;
  const [comps, describe] = match;

  const perSqft = median(comps.map((h) => h.price / h.sqft));
  const factor = CONDITIONS.find((c) => c.id === input.condition)?.factor ?? 1;
  const middle = perSqft * sqft * factor;
  const step = middle >= 1_000_000 ? 10_000 : 5_000;

  return {
    low: roundTo(middle * (1 - SPREAD), step),
    high: roundTo(middle * (1 + SPREAD), step),
    perSqft: Math.round(perSqft),
    count: comps.length,
    basis: describe(comps.length),
  };
}
