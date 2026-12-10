"use client";

import { useId, useState } from "react";
import { RollingNumber } from "@/components/realty/rolling-number";
import { AREA_ORDER, areas, homeTypes, listings, type AreaId, type HomeType } from "@/data/realty";
import { shortPrice } from "@/lib/listings";
import { CONDITIONS, estimateValue, SQFT_MAX, SQFT_MIN, type Condition } from "@/lib/valuation";

const types = Object.keys(homeTypes) as HomeType[];
const sqftText = (n: number) => `${n.toLocaleString("en-US")} sq ft`;

/**
 * "What's my home worth?" The estimate updates as the visitor answers, and
 * the figures roll to their new values.
 */
export function HomeValue() {
  const [area, setArea] = useState<AreaId>("point-loma");
  const [type, setType] = useState<HomeType>("house");
  const [sqft, setSqft] = useState(2200);
  const [condition, setCondition] = useState<Condition>("good");
  const id = useId();

  const estimate = estimateValue({ area, type, sqft, condition }, listings);

  const segment = (on: boolean) =>
    `flex-1 rounded-full px-3 py-2 text-sm font-semibold transition ${
      on ? "bg-ember text-ink" : "text-cream/75 hover:text-cream"
    }`;

  return (
    <div className="rounded-3xl bg-ink p-6 text-cream shadow-2xl shadow-black/20 sm:p-8">
      <h3 className="font-display text-3xl">What&apos;s my home worth?</h3>
      <p className="mt-1 text-sm text-stone">A quick estimate from the homes we&apos;re selling now.</p>

      <div className="mt-6 grid gap-5">
        <div>
          <label htmlFor={`${id}-area`} className="mb-1.5 block text-xs font-semibold text-stone">
            Neighborhood
          </label>
          <select
            id={`${id}-area`}
            value={area}
            onChange={(e) => setArea(e.target.value as AreaId)}
            className="field !rounded-full !bg-white !py-2.5 font-semibold"
          >
            {AREA_ORDER.map((key) => (
              <option key={key} value={key}>
                {areas[key].name}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-stone">Home type</legend>
          <div className="flex rounded-full border border-line bg-white p-1">
            {types.map((key) => (
              <button key={key} type="button" aria-pressed={type === key} onClick={() => setType(key)} className={segment(type === key)}>
                {homeTypes[key]}
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <div className="flex items-baseline justify-between">
            <label htmlFor={`${id}-sqft`} className="text-xs font-semibold text-stone">
              Size
            </label>
            <span className="font-display text-xl tabular-nums">{sqftText(sqft)}</span>
          </div>
          <input
            id={`${id}-sqft`}
            type="range"
            min={SQFT_MIN}
            max={SQFT_MAX}
            step={50}
            value={sqft}
            aria-valuetext={sqftText(sqft)}
            onChange={(e) => setSqft(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-ember"
          />
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-semibold text-stone">Condition</legend>
          <div className="flex rounded-full border border-line bg-white p-1">
            {CONDITIONS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={condition === c.id}
                onClick={() => setCondition(c.id)}
                className={segment(condition === c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {estimate && (
        <div className="mt-6 rounded-2xl bg-coal p-5">
          <p className="text-xs font-semibold tracking-[0.2em] text-stone uppercase">Estimated value</p>
          {/* The figures roll through in-between values, so screen readers
              get the settled range from the line below instead. */}
          <p aria-live="polite" className="sr-only">
            {shortPrice(estimate.low)} to {shortPrice(estimate.high)}
          </p>
          <p aria-hidden="true" className="mt-1 font-display text-4xl text-ember tabular-nums sm:text-5xl">
            <RollingNumber value={estimate.low} format={shortPrice} />
            <span className="text-stone"> – </span>
            <RollingNumber value={estimate.high} format={shortPrice} />
          </p>
          <p className="mt-2 text-sm text-pretty text-stone">
            Based on {estimate.basis}, at about ${estimate.perSqft.toLocaleString("en-US")} per sq ft.
            An estimate, not an appraisal.
          </p>
        </div>
      )}
    </div>
  );
}
