"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CalendarIcon,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  PhoneIcon,
} from "@/components/icons";
import { SaveButton } from "@/components/realty/save-button";
import { goTo, search, useSearch } from "@/components/realty/store";
import { HomeBadge, HomeFacts } from "@/components/realty/ui";
import { agents, areas, homeTypes, type Listing } from "@/data/realty";
import { formatPrice } from "@/lib/listings";
import { estimateMonthly, formatMonthly } from "@/lib/mortgage";

const listedDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", timeZone: "UTC" });

/**
 * A home's photos and details, in a native <dialog>: the browser traps
 * focus inside, closes it on Escape and puts focus back on the card.
 */
export function HomeDialog({ home, onClose }: { home: Listing | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (home && !dialog.open) dialog.showModal();
    if (!home && dialog.open) dialog.close();
  }, [home]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="home-dialog-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
      className="m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-ink p-0 text-cream backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:m-auto sm:h-auto sm:max-h-[92vh] sm:w-[min(94vw,1180px)] sm:rounded-3xl"
    >
      {/* Keyed by home, so the photo position starts over for each one. */}
      {home && <HomeDetails key={home.id} home={home} close={() => dialogRef.current?.close()} />}
    </dialog>
  );
}

function HomeDetails({ home, close }: { home: Listing; close: () => void }) {
  const [photo, setPhoto] = useState(0);
  const { calculator } = useSearch();
  const agent = agents[home.agent];
  const count = home.photos.length;
  const step = (delta: number) => setPhoto((i) => (i + delta + count) % count);
  const current = home.photos[photo];

  const estimate = estimateMonthly({ ...calculator, price: home.price, hoa: home.hoa ?? 0 });

  // Hands over to another section once the dialog has closed.
  const thenGoTo = (section: string) => {
    close();
    requestAnimationFrame(() => goTo(section));
  };

  const facts = [
    { label: "Type", value: homeTypes[home.type] },
    { label: "Built", value: String(home.built) },
    { label: "Price per sq ft", value: formatPrice(home.price / home.sqft) },
    { label: "HOA", value: home.hoa ? `${formatPrice(home.hoa)} a month` : "None" },
    { label: "Listed", value: listedDate.format(new Date(`${home.listed}T00:00:00Z`)) },
  ];

  return (
    <div className="grid lg:grid-cols-[1.35fr_1fr]">
      <div
        className="relative flex flex-col bg-black"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[30rem] lg:flex-1">
          <Image
            key={current.src.src}
            src={current.src}
            alt={current.alt}
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 680px, 100vw"
            className="object-cover"
          />
          <p className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white tabular-nums backdrop-blur">
            {photo + 1} / {count}
          </p>
          <div className="absolute right-3 bottom-3 flex gap-2">
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo" className="grid size-11 place-items-center rounded-full bg-white/90 text-xl text-[#1c2320] shadow transition hover:bg-white">
              <ChevronLeftIcon />
            </button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo" className="grid size-11 place-items-center rounded-full bg-white/90 text-xl text-[#1c2320] shadow transition hover:bg-white">
              <ChevronRightIcon />
            </button>
          </div>
        </div>
        <ul className="flex gap-2 overflow-x-auto bg-ink p-3" aria-label="Photos">
          {home.photos.map((p, i) => (
            <li key={p.src.src + i} className="shrink-0">
              <button
                type="button"
                onClick={() => setPhoto(i)}
                aria-label={`Photo ${i + 1} of ${count}`}
                aria-current={i === photo}
                className={`relative block h-14 w-20 overflow-hidden rounded-lg transition sm:h-16 sm:w-24 ${
                  i === photo ? "ring-2 ring-ember ring-offset-2 ring-offset-ink" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={p.src} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative p-6 sm:p-8 lg:max-h-[92vh] lg:overflow-y-auto">
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          autoFocus
          className="absolute top-4 right-4 grid size-11 place-items-center rounded-full border border-line bg-white text-xl transition hover:border-cream/40"
        >
          <CloseIcon />
        </button>

        {home.badge && <HomeBadge badge={home.badge} />}
        <p className="mt-3 font-display text-5xl tracking-tight">{formatPrice(home.price)}</p>
        <h2 id="home-dialog-title" className="mt-2 pr-12 text-xl font-bold text-balance">
          {home.title}
        </h2>
        <p className="mt-1 text-stone">
          {home.street}, {areas[home.area].name}
        </p>
        <HomeFacts home={home} className="mt-5" />

        <p className="mt-6 leading-relaxed text-pretty text-cream/85">{home.summary}</p>

        <ul className="mt-5 grid gap-2 sm:grid-cols-2">
          {home.features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <CheckIcon className="mt-0.5 shrink-0 text-ember" strokeWidth={2.2} />
              {feature}
            </li>
          ))}
        </ul>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 border-t border-line pt-5 text-sm">
          {facts.map((fact) => (
            <div key={fact.label} className="flex justify-between gap-3 border-b border-line py-2.5">
              <dt className="text-stone">{fact.label}</dt>
              <dd className="text-right font-semibold">{fact.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 rounded-2xl bg-coal p-5">
          <p className="text-sm text-stone">Estimated monthly payment</p>
          <p className="font-display text-4xl">{formatMonthly(estimate.total)}</p>
          <p className="mt-1 text-xs text-stone">
            With {calculator.downPercent}% down at {calculator.rate}% over {calculator.years} years,
            including tax and insurance.
          </p>
          <button
            type="button"
            onClick={() => {
              search.setCalculator({ price: home.price, hoa: home.hoa ?? 0, homeTitle: home.title });
              thenGoTo("mortgage");
            }}
            className="mt-3 text-sm font-semibold text-ember underline underline-offset-4 hover:no-underline"
          >
            Adjust in the mortgage calculator
          </button>
        </div>

        <div className="mt-6 flex items-center gap-4">
          <Image
            src={agent.photo.src}
            alt=""
            width={56}
            height={56}
            className="size-14 rounded-full object-cover"
          />
          <div className="text-sm">
            <p className="font-bold">
              {agent.name}, {agent.role.toLowerCase()}
            </p>
            <a href={`tel:${agent.phone.replace(/\D/g, "")}`} className="inline-flex items-center gap-1.5 text-stone hover:text-ember">
              <PhoneIcon /> {agent.phone}
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              search.setViewingHome(home.id);
              thenGoTo("contact");
            }}
            className="btn btn-primary flex-1"
          >
            <CalendarIcon className="text-base" />
            Book a viewing
          </button>
          <SaveButton
            id={home.id}
            title={home.title}
            withLabel
            className="btn btn-ghost !text-sm"
          />
        </div>
      </div>
    </div>
  );
}
