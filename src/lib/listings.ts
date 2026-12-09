import type { AreaId, HomeType, Listing } from "@/data/realty";

export type ListingFilters = {
  area: AreaId | "any";
  type: HomeType | "any";
  /** 0 means any number of bedrooms. */
  minBeds: number;
  /** null means no limit. */
  maxPrice: number | null;
  savedOnly: boolean;
};

export const DEFAULT_FILTERS: ListingFilters = {
  area: "any",
  type: "any",
  minBeds: 0,
  maxPrice: null,
  savedOnly: false,
};

export type SortKey = "newest" | "price-asc" | "price-desc" | "size";

export const SORTS: Record<SortKey, string> = {
  newest: "Newest",
  "price-asc": "Price: low to high",
  "price-desc": "Price: high to low",
  size: "Largest first",
};

export const BED_OPTIONS = [0, 1, 2, 3, 4] as const;
export const PRICE_STEPS = [750_000, 1_250_000, 2_000_000, 3_000_000, 4_000_000] as const;

/** The homes that match every filter, in their original order. */
export function filterListings<T extends Listing>(
  listings: readonly T[],
  filters: ListingFilters,
  saved: ReadonlySet<string> = new Set(),
): T[] {
  return listings.filter(
    (home) =>
      (filters.area === "any" || home.area === filters.area) &&
      (filters.type === "any" || home.type === filters.type) &&
      home.beds >= filters.minBeds &&
      (filters.maxPrice === null || home.price <= filters.maxPrice) &&
      (!filters.savedOnly || saved.has(home.id)),
  );
}

/** A sorted copy. Ties keep their original order. */
export function sortListings<T extends Listing>(listings: readonly T[], sort: SortKey): T[] {
  const by: Record<SortKey, (a: T, b: T) => number> = {
    newest: (a, b) => b.listed.localeCompare(a.listed),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    size: (a, b) => b.sqft - a.sqft,
  };
  return [...listings].sort(by[sort]);
}

/** True when any filter differs from the defaults. */
export function isFiltered(filters: ListingFilters): boolean {
  return (Object.keys(DEFAULT_FILTERS) as (keyof ListingFilters)[]).some(
    (key) => filters[key] !== DEFAULT_FILTERS[key],
  );
}

/** "$1,149,000" */
export const formatPrice = (amount: number) =>
  `$${Math.round(amount).toLocaleString("en-US")}`;

/** "$1.15M", "$689K": short enough for chips and map pins. */
export function shortPrice(amount: number): string {
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `$${Number(millions.toFixed(millions >= 10 ? 1 : 2))}M`;
  }
  return `$${Math.round(amount / 1000)}K`;
}

/** "1 bed", "3 beds" and the like. */
export const plural = (n: number, word: string) => `${n.toLocaleString("en-US")} ${word}${n === 1 ? "" : "s"}`;

/** Count and lowest price of the homes in each area. */
export function areaSummary(listings: readonly Listing[], area: AreaId) {
  const homes = listings.filter((l) => l.area === area);
  return {
    count: homes.length,
    from: homes.length ? Math.min(...homes.map((h) => h.price)) : null,
  };
}
