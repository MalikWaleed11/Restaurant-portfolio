"use client";

import Image from "next/image";
import { useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { GridIcon, HeartIcon, MapIcon } from "@/components/icons";
import { HomeDialog } from "@/components/realty/home-dialog";
import { HomeMap } from "@/components/realty/home-map";
import { SaveButton } from "@/components/realty/save-button";
import { search, useSaved, useSearch } from "@/components/realty/store";
import { HomeBadge, HomeFacts, RealtyHeading } from "@/components/realty/ui";
import {
  AREA_ORDER,
  areas,
  homeTypes,
  listings,
  type AreaId,
  type HomeType,
  type Listing,
} from "@/data/realty";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import {
  BED_OPTIONS,
  filterListings,
  formatPrice,
  isFiltered,
  PRICE_STEPS,
  shortPrice,
  sortListings,
  SORTS,
  type SortKey,
} from "@/lib/listings";

const typeOptions: (HomeType | "any")[] = ["any", ...(Object.keys(homeTypes) as HomeType[])];

export function Listings() {
  const { filters, sort } = useSearch();
  const saved = useSaved();
  const [openId, setOpenId] = useState<string | null>(null);
  const [view, setView] = useState<"grid" | "map">("grid");
  const gridRef = useRef<HTMLUListElement>(null);
  const firstRun = useRef(true);
  const id = useId();

  const results = sortListings(filterListings(listings, filters, saved), sort);
  const open = listings.find((home) => home.id === openId) ?? null;

  // Bring the homes in one by one whenever the search changes. Nothing is
  // reverted between changes, so a quick second change can't strand a card
  // half-faded.
  useGSAP(
    () => {
      if (firstRun.current) {
        firstRun.current = false;
        return;
      }
      if (!window.matchMedia(MOTION_OK).matches) return;
      gsap.fromTo(
        "[data-home]",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: true,
          clearProps: "opacity,transform",
        },
      );
    },
    { dependencies: [filters, sort], scope: gridRef },
  );

  // Prices the visitor can pick: the usual steps, plus any exact figure the
  // mortgage calculator sent over.
  const priceOptions =
    filters.maxPrice !== null && !(PRICE_STEPS as readonly number[]).includes(filters.maxPrice)
      ? [...PRICE_STEPS, filters.maxPrice].sort((a, b) => a - b)
      : [...PRICE_STEPS];

  const labelClass = "mb-1.5 block text-xs font-semibold text-stone";
  const selectClass = "field !rounded-full !bg-white !py-2.5 font-semibold";

  return (
    <section id="homes" aria-labelledby="homes-title" className="py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RealtyHeading
          id="homes-title"
          eyebrow="For sale"
          title={
            <>
              Homes we&apos;re <em className="text-ember">proud</em> to show.
            </>
          }
        >
          Every home here has been walked through by one of us. Filter by
          neighborhood, size and budget, then tap a home for photos and details.
        </RealtyHeading>

        <div className="reveal mt-12 rounded-3xl border border-line bg-white/70 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1fr_1fr]">
            <div>
              <label htmlFor={`${id}-area`} className={labelClass}>
                Neighborhood
              </label>
              <select
                id={`${id}-area`}
                value={filters.area}
                onChange={(e) => search.setFilters({ area: e.target.value as AreaId | "any" })}
                className={selectClass}
              >
                <option value="any">All neighborhoods</option>
                {AREA_ORDER.map((key) => (
                  <option key={key} value={key}>
                    {areas[key].name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-beds`} className={labelClass}>
                Bedrooms
              </label>
              <select
                id={`${id}-beds`}
                value={filters.minBeds}
                onChange={(e) => search.setFilters({ minBeds: Number(e.target.value) })}
                className={selectClass}
              >
                {BED_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n === 0 ? "Any" : `${n}+`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-price`} className={labelClass}>
                Max price
              </label>
              <select
                id={`${id}-price`}
                value={filters.maxPrice ?? ""}
                onChange={(e) =>
                  search.setFilters({ maxPrice: e.target.value ? Number(e.target.value) : null })
                }
                className={selectClass}
              >
                <option value="">No limit</option>
                {priceOptions.map((step) => (
                  <option key={step} value={step}>
                    Up to {(PRICE_STEPS as readonly number[]).includes(step) ? shortPrice(step) : formatPrice(step)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={`${id}-sort`} className={labelClass}>
                Sort by
              </label>
              <select
                id={`${id}-sort`}
                value={sort}
                onChange={(e) => search.setSort(e.target.value as SortKey)}
                className={selectClass}
              >
                {(Object.keys(SORTS) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORTS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Home type</legend>
              {typeOptions.map((type) => {
                const on = filters.type === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={on}
                    onClick={() => search.setFilters({ type })}
                    className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
                      on
                        ? "border-ember bg-ember text-ink"
                        : "border-line bg-white text-cream/80 hover:border-cream/40"
                    }`}
                  >
                    {type === "any" ? "All types" : homeTypes[type]}
                  </button>
                );
              })}
            </fieldset>
            <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-line sm:block" />
            <button
              type="button"
              aria-pressed={filters.savedOnly}
              onClick={() => search.setFilters({ savedOnly: !filters.savedOnly })}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                filters.savedOnly
                  ? "border-thyme bg-thyme text-ink"
                  : "border-line bg-white text-cream/80 hover:border-cream/40"
              }`}
            >
              <HeartIcon className={filters.savedOnly ? "fill-current" : "text-thyme"} />
              Saved only
              <span className="tabular-nums opacity-70">{saved.size}</span>
            </button>
            {isFiltered(filters) && (
              <button
                type="button"
                onClick={search.resetFilters}
                className="ml-auto text-sm font-semibold text-ember underline underline-offset-4 hover:no-underline"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <p aria-live="polite" className="text-sm text-stone">
            Showing <strong className="font-bold text-cream">{results.length}</strong> of{" "}
            {listings.length} homes
            {filters.area !== "any" && <> in {areas[filters.area].name}</>}
          </p>
          <div role="group" aria-label="View" className="inline-flex rounded-full border border-line bg-white p-1">
            {(["grid", "map"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={view === option}
                onClick={() => setView(option)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                  view === option ? "bg-ember text-ink" : "text-cream/75 hover:text-cream"
                }`}
              >
                {option === "grid" ? <GridIcon /> : <MapIcon />}
                {option === "grid" ? "Grid" : "Map"}
              </button>
            ))}
          </div>
        </div>

        {results.length > 0 && view === "map" ? (
          <HomeMap homes={results} onOpen={setOpenId} />
        ) : results.length > 0 ? (
          <ul ref={gridRef} className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((home) => (
              <li key={home.id} data-home data-skew>
                <HomeCard home={home} onOpen={() => setOpenId(home.id)} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState savedOnly={filters.savedOnly} noneSaved={saved.size === 0} />
        )}
      </div>

      <HomeDialog home={open} onClose={() => setOpenId(null)} />
    </section>
  );
}

/**
 * With a mouse, sliding across a home's photo flips through its photos: the
 * photo is split into one strip per photo, and bars along the bottom show
 * which one is up. The other photos only load once the pointer arrives.
 * Touch and keyboard visitors see them all in the home's dialog.
 */
function HomeCard({ home, onOpen }: { home: Listing; onOpen: () => void }) {
  const photos = home.photos;
  const [shown, setShown] = useState(0);
  const [peeking, setPeeking] = useState(false);
  const photoRef = useRef<HTMLDivElement>(null);

  function onPointerMove(e: ReactPointerEvent<HTMLElement>) {
    const box = photoRef.current?.getBoundingClientRect();
    if (e.pointerType !== "mouse" || photos.length < 2 || !box) return;
    if (e.clientY < box.top || e.clientY > box.bottom) return;
    const strip = Math.floor(((e.clientX - box.left) / box.width) * photos.length);
    setPeeking(true);
    setShown(Math.min(photos.length - 1, Math.max(0, strip)));
  }

  return (
    <article
      onPointerMove={onPointerMove}
      onPointerLeave={() => setShown(0)}
      className="group relative h-full overflow-hidden rounded-3xl border border-line bg-white shadow-sm shadow-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/10"
    >
      <div ref={photoRef} className="relative aspect-[4/3] overflow-hidden bg-coal">
        <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
          {photos.map(
            (photo, i) =>
              (i === 0 || peeking) && (
                <Image
                  key={i}
                  src={photo.src}
                  alt={i === 0 ? photo.alt : ""}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                  className={`object-cover transition-opacity duration-300 ${
                    i === 0 || i === shown ? "opacity-100" : "opacity-0"
                  }`}
                />
              ),
          )}
        </div>
        {photos.length > 1 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 bottom-3 z-10 flex gap-1.5 opacity-0 transition-opacity duration-300 pointer-fine:group-hover:opacity-100"
          >
            {photos.map((_, i) => (
              <span
                key={i}
                className={`h-[3px] flex-1 rounded-full shadow-sm transition-colors duration-300 ${
                  i === shown ? "bg-white" : "bg-white/45"
                }`}
              />
            ))}
          </div>
        )}
        {home.badge && (
          <span className="absolute top-4 left-4">
            <HomeBadge badge={home.badge} />
          </span>
        )}
        <SaveButton
          id={home.id}
          title={home.title}
          className="absolute top-3 right-3 z-10 size-11 rounded-full bg-white/90 text-cream shadow-md backdrop-blur hover:bg-white"
        />
      </div>
      <div className="p-5 sm:p-6">
        <p className="font-display text-3xl tracking-tight">{formatPrice(home.price)}</p>
        <h3 className="mt-1 text-lg font-bold">
          <button
            type="button"
            onClick={onOpen}
            data-cursor="View"
            className="text-left outline-none after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ember"
          >
            {home.title}
          </button>
        </h3>
        <p className="mt-1 text-sm text-stone">
          {home.street} · {areas[home.area].name}
        </p>
        <HomeFacts home={home} className="mt-4 border-t border-line pt-4" />
      </div>
    </article>
  );
}

function EmptyState({ savedOnly, noneSaved }: { savedOnly: boolean; noneSaved: boolean }) {
  const nothingSaved = savedOnly && noneSaved;
  return (
    <div className="mt-6 rounded-3xl border border-dashed border-line bg-white/50 px-6 py-16 text-center">
      <p className="font-display text-4xl">
        {nothingSaved ? "No saved homes yet" : "No homes match that search"}
      </p>
      <p className="mx-auto mt-3 max-w-md text-pretty text-stone">
        {nothingSaved
          ? "Tap the heart on any home to keep it here. Saved homes stay in this browser."
          : "Try a higher budget, fewer bedrooms or another neighborhood. New homes come on most weeks."}
      </p>
      <button type="button" onClick={search.resetFilters} className="btn btn-primary mt-8">
        Show all homes
      </button>
    </div>
  );
}
