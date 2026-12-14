"use client";

import { useMemo, useSyncExternalStore } from "react";
import { DEFAULT_FILTERS, type ListingFilters, type SortKey } from "@/lib/listings";
import { MORTGAGE_DEFAULTS } from "@/lib/mortgage";
import { scrollToElement } from "@/lib/smooth-scroll";

/*
 * The agency's sections talk to each other: the hero search and the
 * neighborhood cards filter the homes, a home's details can open the mortgage
 * calculator at its price, "Book a viewing" picks it in the form, and the
 * featured home opens the same details dialog as the grid. They sit in
 * different parts of the page, so they share this small store instead of a
 * common parent.
 */

export type Calculator = {
  price: number;
  downPercent: number;
  rate: number;
  years: number;
  hoa: number;
  /** The home the figures came from, if any. */
  homeTitle: string | null;
};

type Search = {
  filters: ListingFilters;
  sort: SortKey;
  /** The home picked in the viewing form. */
  viewingHome: string;
  /** The home whose details dialog is open, if any. */
  openHome: string | null;
  calculator: Calculator;
};

const initial: Search = {
  filters: DEFAULT_FILTERS,
  sort: "newest",
  viewingHome: "",
  openHome: null,
  calculator: { ...MORTGAGE_DEFAULTS, hoa: 0, homeTitle: null },
};

let state = initial;
const listeners = new Set<() => void>();

function update(next: Partial<Search>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const search = {
  setFilters: (changes: Partial<ListingFilters>) =>
    update({ filters: { ...state.filters, ...changes } }),
  /** Starts a fresh search, so earlier filters can't hide the results. */
  newSearch: (changes: Partial<ListingFilters>) =>
    update({ filters: { ...DEFAULT_FILTERS, ...changes } }),
  resetFilters: () => update({ filters: DEFAULT_FILTERS }),
  setSort: (sort: SortKey) => update({ sort }),
  setViewingHome: (viewingHome: string) => update({ viewingHome }),
  openHome: (id: string) => update({ openHome: id }),
  closeHome: () => update({ openHome: null }),
  setCalculator: (changes: Partial<Calculator>) =>
    update({ calculator: { ...state.calculator, ...changes } }),
};

export function useSearch(): Search {
  return useSyncExternalStore(subscribe, () => state, () => initial);
}

/** Scrolls to a section and moves keyboard focus to its heading. */
export function goTo(sectionId: string, headingId = `${sectionId}-title`) {
  const section = document.getElementById(sectionId);
  if (section) scrollToElement(section);
  document.getElementById(headingId)?.focus({ preventScroll: true });
}

/* Saved homes stay in the browser, so they're still there next visit. */

const SAVED_KEY = "marlow-reed:saved";
const savedListeners = new Set<() => void>();
// Used when the browser refuses storage (some private modes do).
let unsaved = "[]";

function readSaved(): string {
  try {
    return localStorage.getItem(SAVED_KEY) ?? "[]";
  } catch {
    return unsaved;
  }
}

function subscribeSaved(listener: () => void) {
  savedListeners.add(listener);
  // Another tab saving a home updates this one too.
  const onStorage = (e: StorageEvent) => e.key === SAVED_KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    savedListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function parseSaved(raw: string): string[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function toggleSaved(id: string) {
  const ids = parseSaved(readSaved());
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  } catch {
    // Keep it for this visit at least.
    unsaved = JSON.stringify(next);
  }
  savedListeners.forEach((listener) => listener());
}

/** The ids of the homes this visitor has saved. */
export function useSaved(): ReadonlySet<string> {
  const raw = useSyncExternalStore(subscribeSaved, readSaved, () => "[]");
  return useMemo(() => new Set(parseSaved(raw)), [raw]);
}
