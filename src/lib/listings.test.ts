import { describe, expect, it } from "vitest";
import { listings, type Listing } from "@/data/realty";
import {
  areaSummary,
  DEFAULT_FILTERS,
  filterListings,
  formatPrice,
  isFiltered,
  plural,
  shortPrice,
  sortListings,
} from "@/lib/listings";

const home = (over: Partial<Listing>): Listing => ({ ...listings[0], ...over });

const sample = [
  home({ id: "a", area: "la-jolla", type: "house", beds: 4, price: 3_000_000, sqft: 3000, listed: "2026-11-01" }),
  home({ id: "b", area: "north-park", type: "condo", beds: 1, price: 600_000, sqft: 800, listed: "2026-12-01" }),
  home({ id: "c", area: "north-park", type: "townhouse", beds: 3, price: 1_200_000, sqft: 1800, listed: "2026-11-15" }),
  home({ id: "d", area: "encinitas", type: "house", beds: 3, price: 1_200_000, sqft: 2500, listed: "2026-10-01" }),
];
const ids = (list: Listing[]) => list.map((l) => l.id);

describe("filterListings", () => {
  it("returns everything with the default filters", () => {
    expect(ids(filterListings(sample, DEFAULT_FILTERS))).toEqual(["a", "b", "c", "d"]);
  });

  it("filters by area, type, bedrooms and price together", () => {
    expect(ids(filterListings(sample, { ...DEFAULT_FILTERS, area: "north-park" }))).toEqual(["b", "c"]);
    expect(ids(filterListings(sample, { ...DEFAULT_FILTERS, type: "house" }))).toEqual(["a", "d"]);
    expect(ids(filterListings(sample, { ...DEFAULT_FILTERS, minBeds: 3 }))).toEqual(["a", "c", "d"]);
    expect(ids(filterListings(sample, { ...DEFAULT_FILTERS, maxPrice: 1_200_000 }))).toEqual(["b", "c", "d"]);
    expect(
      ids(filterListings(sample, { ...DEFAULT_FILTERS, area: "north-park", minBeds: 3, maxPrice: 1_200_000 })),
    ).toEqual(["c"]);
  });

  it("shows only saved homes when asked", () => {
    const saved = new Set(["d", "b"]);
    expect(ids(filterListings(sample, { ...DEFAULT_FILTERS, savedOnly: true }, saved))).toEqual(["b", "d"]);
    expect(filterListings(sample, { ...DEFAULT_FILTERS, savedOnly: true })).toEqual([]);
  });
});

describe("sortListings", () => {
  it("sorts each way and leaves the input alone", () => {
    expect(ids(sortListings(sample, "newest"))).toEqual(["b", "c", "a", "d"]);
    expect(ids(sortListings(sample, "price-asc"))).toEqual(["b", "c", "d", "a"]);
    expect(ids(sortListings(sample, "price-desc"))).toEqual(["a", "c", "d", "b"]);
    expect(ids(sortListings(sample, "size"))).toEqual(["a", "d", "c", "b"]);
    expect(ids(sample)).toEqual(["a", "b", "c", "d"]);
  });
});

describe("helpers", () => {
  it("knows when filters are in use", () => {
    expect(isFiltered(DEFAULT_FILTERS)).toBe(false);
    expect(isFiltered({ ...DEFAULT_FILTERS, minBeds: 2 })).toBe(true);
  });

  it("formats prices", () => {
    expect(formatPrice(1_149_000)).toBe("$1,149,000");
    expect(shortPrice(1_149_000)).toBe("$1.15M");
    expect(shortPrice(2_000_000)).toBe("$2M");
    expect(shortPrice(4_250_000)).toBe("$4.25M");
    expect(shortPrice(689_000)).toBe("$689K");
  });

  it("pluralises", () => {
    expect(plural(1, "bed")).toBe("1 bed");
    expect(plural(3, "bath")).toBe("3 baths");
  });

  it("summarises an area", () => {
    expect(areaSummary(sample, "north-park")).toEqual({ count: 2, from: 600_000 });
    expect(areaSummary(sample, "point-loma")).toEqual({ count: 0, from: null });
  });
});

describe("the real listings", () => {
  it("have unique ids, a cover photo with alt text and sane numbers", () => {
    expect(new Set(listings.map((l) => l.id)).size).toBe(listings.length);
    for (const l of listings) {
      expect(l.photos.length).toBeGreaterThan(0);
      for (const p of l.photos) expect(p.alt.length).toBeGreaterThan(10);
      expect(l.price).toBeGreaterThan(100_000);
      expect(l.beds).toBeGreaterThan(0);
      expect(l.listed).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
