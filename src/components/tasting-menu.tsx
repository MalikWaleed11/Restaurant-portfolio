"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { ArrowRightIcon, MinusIcon, PlusIcon, WineIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import { tasting } from "@/data/tasting";
import { MAX_PARTY_SIZE } from "@/lib/reservation";
import {
  clampGuests,
  formatUSD,
  pricePerGuest,
  TASTING_EVENT,
  tastingTotal,
  type TastingChoice,
} from "@/lib/tasting";

const pad = (n: number) => String(n).padStart(2, "0");
const { courses } = tasting;

/**
 * The chef's tasting menu. On big screens a photo of the course you're
 * reading stays pinned beside the list and swaps as you scroll. A wine
 * pairing switch adds a glass to every course, and the table total follows
 * the guest count. Booking jumps to the reservation form and fills it in.
 */
export function TastingMenu() {
  const [active, setActive] = useState(0);
  const [pairing, setPairing] = useState(false);
  const [guests, setGuests] = useState(2);
  const listRef = useRef<HTMLOListElement>(null);

  // The course crossing the middle of the screen is the one in the photo.
  useEffect(() => {
    const items = listRef.current?.querySelectorAll<HTMLElement>("[data-course]");
    if (!items?.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.course));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const course = courses[active];

  return (
    <section
      id="tasting"
      aria-labelledby="tasting-title"
      className="relative overflow-clip py-24 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[36rem] w-[64rem] -translate-x-1/2 rounded-full bg-ember/10 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            id="tasting-title"
            eyebrow="The chef's table"
            title={
              <>
                Six courses, <em className="text-ember">one fire.</em>
              </>
            }
          >
            Let Elena cook for you. {tasting.name} follows the season across six
            courses, served to the whole table {tasting.nights}.
          </SectionHeading>
          <p className="reveal flex items-baseline gap-2">
            <span className="font-display text-5xl text-ember sm:text-6xl">{formatUSD(tasting.price)}</span>
            <span className="text-stone">per guest</span>
          </p>
        </div>

        <div className="mt-14 grid gap-12 lg:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          {/* Big screens only: the photo stays pinned while the courses scroll past. */}
          <div className="hidden lg:block">
            <figure className="grain sticky top-28 h-[min(40rem,calc(100svh-10rem))] overflow-hidden rounded-[2rem] border border-line">
              <div className="absolute inset-0">
                {courses.map((c, i) => (
                  <Image
                    key={c.name}
                    src={c.image}
                    alt={i === active ? c.alt : ""}
                    aria-hidden={i !== active}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 40vw, 1px"
                    className={`object-cover transition-[opacity,scale] duration-700 ease-out motion-reduce:transition-none ${
                      i === active ? "scale-100 opacity-100" : "scale-105 opacity-0"
                    }`}
                  />
                ))}
              </div>
              <figcaption className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-4 rounded-2xl border border-line bg-ink/70 px-5 py-3 backdrop-blur-md">
                <span key={course.stage} className="font-display text-lg motion-safe:animate-tick">
                  {course.stage}
                </span>
                <span className="text-sm text-stone tabular-nums">
                  {pad(active + 1)} / {pad(courses.length)}
                </span>
              </figcaption>
            </figure>
          </div>

          <div>
            <ol ref={listRef} className="divide-y divide-line border-y border-line">
              {courses.map((c, i) => (
                <li
                  key={c.name}
                  data-course={i}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                  className={`grid grid-cols-[4.5rem_minmax(0,1fr)] gap-5 py-7 transition-opacity duration-500 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-7 lg:grid-cols-[4rem_minmax(0,1fr)] lg:py-12 ${
                    i === active ? "" : "lg:opacity-40"
                  }`}
                >
                  <div className="relative aspect-square overflow-hidden rounded-2xl lg:hidden">
                    <Image
                      src={c.image}
                      alt={c.alt}
                      fill
                      placeholder="blur"
                      sizes="88px"
                      className="object-cover"
                    />
                  </div>
                  <p aria-hidden="true" className="hidden font-display text-4xl text-ember tabular-nums lg:block">
                    {pad(i + 1)}
                  </p>
                  <div>
                    <p className="eyebrow">
                      <span className="lg:hidden">{pad(i + 1)} · </span>
                      {c.stage}
                    </p>
                    <h3 className="mt-2 font-display text-2xl text-balance sm:text-3xl">{c.name}</h3>
                    <p className="mt-2 leading-relaxed text-pretty text-stone">{c.description}</p>
                    <div
                      data-wine
                      aria-hidden={!pairing}
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
                        pairing ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-coal px-3.5 py-1.5 text-sm text-cream/85">
                          <WineIcon className="shrink-0 text-ember" />
                          <span className="sr-only">Paired with </span>
                          {c.wine}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <TableCard
              pairing={pairing}
              guests={guests}
              onPairing={setPairing}
              onGuests={(n) => setGuests(clampGuests(n))}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function TableCard({
  pairing,
  guests,
  onPairing,
  onGuests,
}: TastingChoice & { onPairing: (on: boolean) => void; onGuests: (n: number) => void }) {
  const id = useId();
  const total = tastingTotal({ guests, pairing });

  return (
    <div className="mt-12 grid gap-6 rounded-[2rem] border border-line bg-coal p-6 sm:grid-cols-2 sm:gap-10 sm:p-8">
      <div>
        <div className="flex items-center justify-between gap-5">
          <div>
            <p id={`${id}-pairing`} className="font-medium">
              Wine pairing
            </p>
            <p id={`${id}-pairing-hint`} className="mt-0.5 text-sm text-stone">
              +{formatUSD(tasting.pairing)} per guest, a glass with every course
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={pairing}
            aria-labelledby={`${id}-pairing`}
            aria-describedby={`${id}-pairing-hint`}
            onClick={() => onPairing(!pairing)}
            className={`relative h-8 w-14 shrink-0 rounded-full border transition-colors duration-300 ${
              pairing ? "border-ember bg-ember" : "border-line bg-ash"
            }`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-1/2 left-1 size-6 -translate-y-1/2 rounded-full transition-[translate,background-color] duration-300 ${
                pairing ? "translate-x-6 bg-ink" : "bg-cream"
              }`}
            />
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between gap-5 border-t border-line pt-5">
          <p id={`${id}-guests`} className="font-medium">
            Guests
          </p>
          <div
            role="group"
            aria-labelledby={`${id}-guests`}
            className="flex items-center gap-1 rounded-full border border-line p-1"
          >
            <button
              type="button"
              aria-label="One guest fewer"
              disabled={guests <= 1}
              onClick={() => onGuests(guests - 1)}
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-cream/10 disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <MinusIcon />
            </button>
            <span className="w-8 text-center font-display text-xl tabular-nums">{guests}</span>
            <button
              type="button"
              aria-label="One guest more"
              disabled={guests >= MAX_PARTY_SIZE}
              onClick={() => onGuests(guests + 1)}
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-cream/10 disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <PlusIcon />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 border-t border-line pt-6 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-10">
        <div className="flex items-end justify-between gap-5">
          <p aria-live="polite" aria-atomic="true">
            <span className="block text-sm text-stone">
              Table total<span className="sr-only"> for {guests} {guests === 1 ? "guest" : "guests"}</span>
            </span>
            <span key={total} className="block font-display text-4xl tabular-nums motion-safe:animate-tick">
              {formatUSD(total)}
            </span>
          </p>
          <p className="text-right text-sm text-stone">
            {formatUSD(pricePerGuest(pairing))} per guest
            <br />
            before tax &amp; tip
          </p>
        </div>
        <div>
          <a
            href="#reserve"
            onClick={() =>
              window.dispatchEvent(
                new CustomEvent<TastingChoice>(TASTING_EVENT, { detail: { guests, pairing } }),
              )
            }
            className="btn btn-primary group w-full"
          >
            Book the tasting menu
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </a>
          <p className="mt-3 text-center text-xs text-stone">
            Served {tasting.nights}, for the whole table.
          </p>
        </div>
      </div>
    </div>
  );
}
