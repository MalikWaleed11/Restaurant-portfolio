"use client";

import { useId, useState, type FormEvent } from "react";
import { SearchIcon } from "@/components/icons";
import { goTo, search } from "@/components/realty/store";
import { AREA_ORDER, areas, homeTypes, type AreaId, type HomeType } from "@/data/realty";
import { PRICE_STEPS, shortPrice } from "@/lib/listings";

/** The search box over the hero photo. It filters the homes further down. */
export function HeroSearch() {
  const id = useId();
  const [area, setArea] = useState<AreaId | "any">("any");
  const [type, setType] = useState<HomeType | "any">("any");
  const [maxPrice, setMaxPrice] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    search.newSearch({ area, type, maxPrice: maxPrice ? Number(maxPrice) : null });
    goTo("homes");
  }

  const fieldClass =
    "w-full bg-transparent pt-0.5 text-base font-semibold text-cream outline-none";

  return (
    <form
      role="search"
      aria-label="Search homes"
      onSubmit={submit}
      className="grid max-w-4xl gap-px overflow-hidden rounded-3xl bg-line text-cream shadow-2xl shadow-black/30 sm:grid-cols-[1fr_1fr_1fr_auto]"
    >
      <label className="block bg-ink px-5 py-3 focus-within:bg-coal">
        <span className="block text-xs font-semibold text-stone">Neighborhood</span>
        <select
          id={`${id}-area`}
          value={area}
          onChange={(e) => setArea(e.target.value as AreaId | "any")}
          className={fieldClass}
        >
          <option value="any">All of San Diego</option>
          {AREA_ORDER.map((key) => (
            <option key={key} value={key}>
              {areas[key].name}
            </option>
          ))}
        </select>
      </label>
      <label className="block bg-ink px-5 py-3 focus-within:bg-coal">
        <span className="block text-xs font-semibold text-stone">Home type</span>
        <select
          id={`${id}-type`}
          value={type}
          onChange={(e) => setType(e.target.value as HomeType | "any")}
          className={fieldClass}
        >
          <option value="any">Any type</option>
          {(Object.keys(homeTypes) as HomeType[]).map((key) => (
            <option key={key} value={key}>
              {homeTypes[key]}
            </option>
          ))}
        </select>
      </label>
      <label className="block bg-ink px-5 py-3 focus-within:bg-coal">
        <span className="block text-xs font-semibold text-stone">Max price</span>
        <select
          id={`${id}-price`}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          className={fieldClass}
        >
          <option value="">No limit</option>
          {PRICE_STEPS.map((step) => (
            <option key={step} value={step}>
              Up to {shortPrice(step)}
            </option>
          ))}
        </select>
      </label>
      <div className="bg-ink p-2">
        <button type="submit" className="btn btn-primary h-full w-full !rounded-2xl !px-7 py-4 text-base">
          <SearchIcon className="text-lg" />
          Search
        </button>
      </div>
    </form>
  );
}
