"use client";

import { useRef, useState } from "react";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { GymHeading } from "@/components/gym/ui";
import { plans } from "@/data/gym";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { FREE_MONTHS_YEARLY, formatDollars, priceFor, type Billing } from "@/lib/pricing";

const billingOptions: { id: Billing; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "yearly", label: "Yearly" },
];

export function GymPricing() {
  const [billing, setBilling] = useState<Billing>("monthly");
  const sectionRef = useRef<HTMLElement>(null);
  const previous = useRef<Billing>(billing);

  // Count each price from its old figure to its new one. The price element
  // is remounted on every switch (see its key), so GSAP writing its text
  // never leaves React holding a stale text node.
  useGSAP(
    () => {
      const from = previous.current;
      previous.current = billing;
      if (from === billing) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        for (const el of gsap.utils.toArray<HTMLElement>("[data-price]")) {
          const plan = plans.find((p) => p.id === el.dataset.price);
          if (!plan) continue;
          const value = { n: priceFor(plan.monthly, from).perMonth };
          el.textContent = formatDollars(value.n);
          gsap.to(value, {
            n: priceFor(plan.monthly, billing).perMonth,
            duration: 0.6,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = formatDollars(Math.round(value.n));
            },
          });
        }
      });
      return () => mm.revert();
    },
    { dependencies: [billing], scope: sectionRef },
  );

  return (
    <section ref={sectionRef} id="pricing" aria-labelledby="pricing-title" className="py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <GymHeading
            id="pricing-title"
            eyebrow="Membership"
            title={
              <>
                Simple prices. <span className="text-volt">No contracts.</span>
              </>
            }
          >
            No joining fee and no lock-in: cancel any month. Pay yearly and get{" "}
            {FREE_MONTHS_YEARLY} months free.
          </GymHeading>

          <div
            role="radiogroup"
            aria-label="Billing"
            className="reveal inline-flex shrink-0 self-start rounded-full border border-line bg-coal p-1.5 lg:self-end"
          >
            {billingOptions.map((option) => {
              const on = option.id === billing;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setBilling(option.id)}
                  className={`rounded-full px-5 py-2.5 text-sm font-bold tracking-wide uppercase transition-colors ${
                    on ? "bg-volt text-ink" : "text-cream/70 hover:text-cream"
                  }`}
                >
                  {option.label}
                  {option.id === "yearly" && (
                    <span className={`ml-2 text-xs ${on ? "text-ink/70" : "text-volt"}`}>
                      −{Math.round((FREE_MONTHS_YEARLY / 12) * 100)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-14 grid gap-6 lg:grid-cols-3">
          {plans.map((plan) => {
            const price = priceFor(plan.monthly, billing);
            return (
              <li
                key={plan.id}
                data-spotlight
                className={`reveal relative flex flex-col rounded-3xl border p-8 transition-colors duration-500 sm:p-10 ${
                  plan.featured
                    ? "border-volt bg-volt/[0.06] shadow-[0_0_60px_rgb(198_244_50/0.12)]"
                    : "border-line bg-coal"
                }`}
              >
                {plan.featured && (
                  <p className="absolute -top-3.5 left-8 -skew-x-6 rounded-md bg-volt px-3 py-1 text-xs font-bold tracking-widest text-ink uppercase">
                    Most popular
                  </p>
                )}
                <h3 className="font-display text-4xl uppercase">{plan.name}</h3>
                <p className="mt-2 text-stone">{plan.blurb}</p>
                <p className="mt-8 flex items-baseline gap-2">
                  <span
                    key={billing}
                    data-price={plan.id}
                    className="font-display text-7xl leading-none tabular-nums"
                  >
                    {formatDollars(price.perMonth)}
                  </span>
                  <span className="text-stone">/ month</span>
                </p>
                <p className="mt-2 min-h-5 text-sm text-stone">
                  {billing === "yearly"
                    ? `${formatDollars(price.total)} billed yearly · save ${formatDollars(price.saving)}`
                    : "Billed monthly · cancel any time"}
                </p>
                <ul className="mt-8 flex-1 space-y-3">
                  {plan.includes.map((line) => (
                    <li key={line} className="flex items-start gap-3 text-cream/85">
                      <CheckIcon className="mt-1 shrink-0 text-volt" />
                      {line}
                    </li>
                  ))}
                </ul>
                <a
                  href="#trial"
                  className={`btn group mt-10 uppercase ${plan.featured ? "btn-primary" : "btn-ghost"}`}
                >
                  Start with a free week
                  <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                </a>
              </li>
            );
          })}
        </ul>

        <p className="reveal mt-10 text-center text-stone">
          Not sure which fits?{" "}
          <a href="#plan-finder" className="font-semibold text-cream underline decoration-volt underline-offset-4 hover:text-volt">
            Take the 30-second quiz
          </a>
        </p>
      </div>
    </section>
  );
}
