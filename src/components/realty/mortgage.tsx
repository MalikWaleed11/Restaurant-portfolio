"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { goTo, search, useSearch } from "@/components/realty/store";
import { RealtyHeading } from "@/components/realty/ui";
import { listings } from "@/data/realty";
import { filterListings, DEFAULT_FILTERS, formatPrice, plural } from "@/lib/listings";
import {
  estimateMonthly,
  formatMonthly,
  INSURANCE_RATE,
  MORTGAGE_DEFAULTS,
  MORTGAGE_LIMITS,
  PROPERTY_TAX_RATE,
  TERMS,
} from "@/lib/mortgage";
import { gsap, MOTION_OK } from "@/lib/gsap";

export function MortgageCalculator() {
  const { calculator } = useSearch();
  const id = useId();
  const { price, downPercent, rate, years, hoa, homeTitle } = calculator;
  const e = estimateMonthly({ price, downPercent, rate, years, hoa });
  const inBudget = filterListings(listings, { ...DEFAULT_FILTERS, maxPrice: price }).length;

  const parts = [
    { label: "Principal & interest", value: e.principalInterest, color: "bg-ink" },
    { label: `Property tax (${PROPERTY_TAX_RATE}% a year)`, value: e.tax, color: "bg-[#e0a96d]" },
    { label: `Home insurance (about ${INSURANCE_RATE}% a year)`, value: e.insurance, color: "bg-[#9cc5b3]" },
    ...(hoa > 0 ? [{ label: "HOA", value: hoa, color: "bg-[#5f8a7c]" }] : []),
  ];

  // Moving the price by hand means it's no longer that home's figures.
  const setPrice = (value: number) => search.setCalculator({ price: value, homeTitle: null, hoa: 0 });

  return (
    <section id="mortgage" aria-labelledby="mortgage-title" className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RealtyHeading
          id="mortgage-title"
          eyebrow="Mortgage calculator"
          title={
            <>
              What would it <em className="text-ember">really</em> cost?
            </>
          }
        >
          Move the sliders to see a monthly payment, with property tax and
          insurance included. Or open any home and send its price here.
        </RealtyHeading>

        <div className="reveal mt-14 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-8 rounded-3xl border border-line bg-white p-6 sm:p-8">
            {homeTitle && (
              <p className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-coal px-4 py-3 text-sm">
                <span>
                  Using the price of <strong>{homeTitle}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => search.setCalculator({ ...MORTGAGE_DEFAULTS, hoa: 0, homeTitle: null })}
                  className="font-semibold text-ember underline underline-offset-4"
                >
                  Start over
                </button>
              </p>
            )}

            <Slider
              id={`${id}-price`}
              label="Home price"
              display={formatPrice(price)}
              value={price}
              {...MORTGAGE_LIMITS.price}
              onChange={setPrice}
              valueText={formatPrice(price)}
              ends={[formatPrice(MORTGAGE_LIMITS.price.min), formatPrice(MORTGAGE_LIMITS.price.max)]}
            />
            <Slider
              id={`${id}-down`}
              label="Down payment"
              display={`${downPercent}% · ${formatPrice(e.down)}`}
              value={downPercent}
              {...MORTGAGE_LIMITS.downPercent}
              onChange={(v) => search.setCalculator({ downPercent: v })}
              valueText={`${downPercent} percent, ${formatPrice(e.down)}`}
              ends={[`${MORTGAGE_LIMITS.downPercent.min}%`, `${MORTGAGE_LIMITS.downPercent.max}%`]}
            />
            <Slider
              id={`${id}-rate`}
              label="Interest rate"
              display={`${rate.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")}%`}
              value={rate}
              {...MORTGAGE_LIMITS.rate}
              onChange={(v) => search.setCalculator({ rate: v })}
              valueText={`${rate} percent`}
              ends={[`${MORTGAGE_LIMITS.rate.min}%`, `${MORTGAGE_LIMITS.rate.max}%`]}
            />

            <fieldset>
              <legend className="mb-3 text-sm font-semibold">Loan term</legend>
              <div className="grid grid-cols-2 gap-2 rounded-full bg-coal p-1.5">
                {TERMS.map((term) => (
                  <label
                    key={term}
                    className="cursor-pointer rounded-full px-4 py-2.5 text-center text-sm font-semibold transition has-checked:bg-ember has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ember"
                  >
                    <input
                      type="radio"
                      name={`${id}-term`}
                      value={term}
                      checked={years === term}
                      onChange={() => search.setCalculator({ years: term })}
                      className="sr-only"
                    />
                    {term} years
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="flex flex-col rounded-3xl bg-ember p-6 text-ink sm:p-8">
            <p className="text-sm font-semibold opacity-80">Estimated monthly payment</p>
            <p className="mt-1 font-display text-7xl tracking-tight tabular-nums sm:text-8xl">
              <RollingNumber value={e.total} />
            </p>

            <div aria-hidden="true" className="mt-6 flex h-3 overflow-hidden rounded-full bg-ink/15">
              {parts.map((part) => (
                <span
                  key={part.label}
                  className={`${part.color} h-full transition-[width] duration-500 first:rounded-l-full`}
                  style={{ width: `${(part.value / e.total) * 100}%` }}
                />
              ))}
            </div>
            <ul className="mt-5 space-y-2.5 text-sm">
              {parts.map((part) => (
                <li key={part.label} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className={`size-2.5 rounded-full ring-1 ring-ink/40 ${part.color}`} />
                    {part.label}
                  </span>
                  <span className="font-semibold tabular-nums">{formatMonthly(part.value)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-ink/20 pt-5 text-sm">
              <div>
                <dt className="opacity-75">Loan amount</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular-nums">{formatPrice(e.loan)}</dd>
              </div>
              <div>
                <dt className="opacity-75">Interest over {years} years</dt>
                <dd className="mt-0.5 text-lg font-semibold tabular-nums">{formatPrice(e.interest)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => {
                search.newSearch({ maxPrice: price });
                goTo("homes");
              }}
              className="btn mt-8 bg-ink text-cream hover:bg-white sm:self-start"
            >
              See {plural(inBudget, "home")} up to {formatPrice(price)}
              <ArrowRightIcon />
            </button>
            <p className="mt-auto pt-6 text-xs opacity-70">
              An estimate to help you plan, not a loan offer. Your lender will
              give you exact figures.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Slider({
  id,
  label,
  display,
  value,
  min,
  max,
  step,
  onChange,
  valueText,
  ends,
}: {
  id: string;
  label: string;
  display: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  valueText: string;
  /** Labels for the two ends of the track. */
  ends: [string, string];
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <span className="font-display text-2xl tabular-nums">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={valueText}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-3 h-2 w-full cursor-pointer accent-ember"
      />
      <div aria-hidden="true" className="mt-1 flex justify-between text-xs text-stone">
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

/**
 * The monthly total rolls to its new value as the sliders move. GSAP owns
 * the text after the first render; React only supplies the starting value.
 */
function RollingNumber({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const [initial] = useState(() => formatMonthly(value));

  useEffect(() => {
    const el = ref.current;
    if (!el || shown.current === value) return;
    const show = (n: number) => {
      shown.current = n;
      el.textContent = formatMonthly(n);
    };
    if (!window.matchMedia(MOTION_OK).matches) return show(value);
    const count = { n: shown.current };
    const tween = gsap.to(count, {
      n: value,
      duration: 0.6,
      ease: "power3.out",
      onUpdate: () => show(count.n),
    });
    return () => {
      tween.kill();
    };
  }, [value]);

  return <span ref={ref}>{initial}</span>;
}
