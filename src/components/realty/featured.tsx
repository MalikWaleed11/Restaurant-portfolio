"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PhoneIcon,
  PinIcon,
} from "@/components/icons";
import { SaveButton } from "@/components/realty/save-button";
import { goTo, search, useSearch } from "@/components/realty/store";
import { HomeBadge } from "@/components/realty/ui";
import { agents, areas, FEATURED_HOME_ID, listings } from "@/data/realty";
import { formatPrice } from "@/lib/listings";
import { estimateMonthly, formatMonthly } from "@/lib/mortgage";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "Home of the week": one listing on a dark band, with a big photo that
 * slowly drifts closer, thumbnails to flip through the rest, and the same
 * actions as the home's dialog.
 */
export function FeaturedHome() {
  const home = listings.find((h) => h.id === FEATURED_HOME_ID);
  const [photo, setPhoto] = useState(0);
  const { calculator } = useSearch();
  if (!home) return null;

  const agent = agents[home.agent];
  const count = home.photos.length;
  const step = (delta: number) => setPhoto((i) => (i + delta + count) % count);
  const estimate = estimateMonthly({ ...calculator, price: home.price, hoa: home.hoa ?? 0 });
  const stats = [
    { value: String(home.beds), label: "Bedrooms" },
    { value: String(home.baths), label: "Bathrooms" },
    { value: home.sqft.toLocaleString("en-US"), label: "Square feet" },
    { value: String(home.built), label: "Built" },
  ];

  return (
    <section id="featured" aria-labelledby="featured-title" className="marlow-night relative overflow-clip py-24 lg:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 -right-40 size-[40rem] rounded-full bg-ember/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <div className="max-w-4xl">
            <p className="eyebrow reveal">Home of the week</p>
            <h2
              id="featured-title"
              tabIndex={-1}
              data-split
              className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-balance outline-none sm:text-6xl lg:text-7xl"
            >
              {home.title}
            </h2>
            <p className="reveal mt-5 flex items-center gap-2 text-stone">
              <PinIcon aria-hidden="true" className="shrink-0 text-ember" />
              {home.street}, {areas[home.area].name}
            </p>
          </div>
          <div className="reveal sm:text-right">
            <p className="font-display text-4xl tracking-tight sm:text-5xl">{formatPrice(home.price)}</p>
            <p className="mt-1 text-sm text-stone">
              About {formatMonthly(estimate.total)} a month with {calculator.downPercent}% down
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
          <div>
            <div
              data-clip
              className="grain relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-coal sm:aspect-[16/10]"
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") step(1);
                if (e.key === "ArrowLeft") step(-1);
              }}
            >
              <div className="absolute inset-0">
                {home.photos.map((p, i) => (
                  <Image
                    key={p.alt}
                    src={p.src}
                    alt={i === photo ? p.alt : ""}
                    aria-hidden={i !== photo}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 62vw, 100vw"
                    className={`object-cover transition-opacity duration-1000 ease-out motion-reduce:transition-none ${
                      i === photo ? "opacity-100 motion-safe:animate-kenburns" : "opacity-0"
                    }`}
                  />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/60 to-transparent"
              />
              {home.badge && (
                <span className="absolute top-5 left-5 z-10">
                  <HomeBadge badge={home.badge} />
                </span>
              )}
              <div className="absolute inset-x-5 bottom-5 z-10 flex items-center justify-between gap-4 text-white">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous photo"
                    className="grid size-11 place-items-center rounded-full border border-white/25 bg-black/35 text-lg backdrop-blur-md transition-colors hover:bg-black/60"
                  >
                    <ChevronLeftIcon />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next photo"
                    className="grid size-11 place-items-center rounded-full border border-white/25 bg-black/35 text-lg backdrop-blur-md transition-colors hover:bg-black/60"
                  >
                    <ChevronRightIcon />
                  </button>
                </div>
                <p aria-live="polite" className="font-display text-lg tabular-nums">
                  <span className="sr-only">Photo </span>
                  {pad(photo + 1)}
                  <span className="text-white/60"> / {pad(count)}</span>
                </p>
              </div>
            </div>

            <ul className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">
              {home.photos.map((p, i) => (
                <li key={p.alt}>
                  <button
                    type="button"
                    onClick={() => setPhoto(i)}
                    aria-label={`Show photo ${i + 1}: ${p.alt}`}
                    aria-pressed={i === photo}
                    className={`group relative block aspect-[4/3] w-full overflow-hidden rounded-xl outline-offset-2 transition-opacity duration-300 sm:rounded-2xl ${
                      i === photo ? "opacity-100" : "opacity-50 hover:opacity-90"
                    }`}
                  >
                    <Image
                      src={p.src}
                      alt=""
                      fill
                      placeholder="blur"
                      sizes="(min-width: 1024px) 12vw, 24vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute inset-0 rounded-[inherit] ring-2 transition-colors ring-inset ${
                        i === photo ? "ring-ember" : "ring-transparent"
                      }`}
                    />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal flex flex-col rounded-[2rem] border border-line bg-coal p-6 sm:p-8">
            <p className="leading-relaxed text-pretty text-cream/85">{home.summary}</p>

            <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line">
              {stats.map((s) => (
                <div key={s.label} className="bg-coal p-4">
                  <dt className="text-xs text-stone">{s.label}</dt>
                  <dd className="mt-1 font-display text-3xl tracking-tight">{s.value}</dd>
                </div>
              ))}
            </dl>

            <ul className="mt-6 space-y-2.5 text-sm">
              {home.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5 text-cream/85">
                  <CheckIcon className="mt-0.5 shrink-0 text-ember" strokeWidth={2.2} />
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center gap-3 border-t border-line pt-6">
              <Image
                src={agent.photo.src}
                alt=""
                width={48}
                height={48}
                className="size-12 rounded-full object-cover"
              />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">Listed by {agent.name}</p>
                <a
                  href={`tel:${agent.phone.replace(/\D/g, "")}`}
                  className="inline-flex items-center gap-1.5 text-stone transition-colors hover:text-ember"
                >
                  <PhoneIcon aria-hidden="true" /> {agent.phone}
                </a>
              </div>
            </div>

            <div className="mt-6 grid gap-3 lg:mt-auto lg:pt-6">
              <button
                type="button"
                onClick={() => {
                  search.setViewingHome(home.id);
                  goTo("contact");
                }}
                className="btn btn-primary w-full"
              >
                <CalendarIcon className="text-base" />
                Book a viewing
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => search.openHome(home.id)}
                  className="btn btn-ghost group flex-1 !text-sm"
                >
                  All details
                  <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                </button>
                <SaveButton id={home.id} title={home.title} withLabel className="btn btn-ghost !text-sm" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
