"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { search } from "@/components/realty/store";
import { HomeFacts } from "@/components/realty/ui";
import { AREA_ORDER, areas, type Listing } from "@/data/realty";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { AREA_CENTERS, MAP_HEIGHT, MAP_WIDTH, pinStyle, placePins } from "@/lib/home-map";
import { formatPrice, shortPrice } from "@/lib/listings";

const pins = placePins();

/** Where each neighborhood's name sits, relative to its homes. */
const LABEL_OFFSET = { x: 0, y: -88 };

// The coast, drawn by hand: Encinitas at the top, La Jolla's headland,
// Mission Bay, the Point Loma peninsula and San Diego Bay at the bottom.
const COAST =
  "M 470 0 C 450 60 432 120 424 170 C 414 222 402 262 362 296 C 332 322 300 334 306 360 C 312 386 352 392 372 410 C 386 424 392 440 402 455 L 420 470 C 406 492 396 522 392 560 C 388 600 396 640 410 668 C 428 652 432 612 442 572 C 462 546 502 546 522 572 C 542 602 548 642 560 700";
const LAND = `${COAST} L ${MAP_WIDTH} ${MAP_HEIGHT} L ${MAP_WIDTH} 0 Z`;

/**
 * The homes on a hand-drawn map. Pins show the price (dots on small
 * screens), hovering one previews the home, and clicking opens its details.
 */
export function HomeMap({ homes, onOpen }: { homes: readonly Listing[]; onOpen: (id: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Listing | null>(null);
  const shown = homes.map((home) => pins.get(home.id)).filter((pin) => pin !== undefined);
  const key = homes.map((h) => h.id).join();

  // The coast draws itself once; the pins drop in whenever the results change.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from("[data-coast]", { drawSVG: "0%", duration: 1.6, ease: "power2.inOut" });
        gsap.from("[data-area-label]", { opacity: 0, y: 10, duration: 0.6, stagger: 0.1, delay: 0.4 });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  useGSAP(
    () => {
      if (!window.matchMedia(MOTION_OK).matches) return;
      gsap.fromTo(
        "[data-pin]",
        { opacity: 0, y: -18, scale: 0.6 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.05, delay: 0.2, ease: "back.out(2)", clearProps: "opacity,transform" },
      );
    },
    { dependencies: [key], scope: ref },
  );

  return (
    <div ref={ref} className="mt-6 overflow-hidden rounded-3xl border border-line bg-[#dfe8e4]">
      <div role="region" aria-label="Map of the homes for sale" className="relative aspect-[10/7]">
        <svg
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          aria-hidden="true"
          className="absolute inset-0 size-full"
        >
          <defs>
            <pattern id="map-waves" width="28" height="14" patternUnits="userSpaceOnUse">
              <path d="M0 7 q7 -5 14 0 t14 0" fill="none" stroke="#1f4a3c" strokeOpacity="0.07" strokeWidth="1.2" />
            </pattern>
          </defs>
          <rect width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#map-waves)" />
          <path d={LAND} fill="#f6f2ec" />
          {/* Mission Bay */}
          <ellipse cx="455" cy="450" rx="34" ry="20" fill="#dfe8e4" />
          {/* I-5, inland, running the length of the coast */}
          <path
            d="M 560 0 C 540 120 520 240 540 340 C 560 440 600 560 640 700"
            fill="none"
            stroke="#8a5a2b"
            strokeOpacity="0.35"
            strokeWidth="3"
            strokeDasharray="10 8"
          />
          <text x="572" y="200" className="fill-[#8a5a2b]/60 text-[15px] font-semibold">
            I-5
          </text>
          <path data-coast d={COAST} fill="none" stroke="#1f4a3c" strokeOpacity="0.55" strokeWidth="2.5" />
          <text x="150" y="420" className="fill-[#1f4a3c]/40 font-display text-[30px] italic">
            Pacific Ocean
          </text>
          <text x="600" y="610" className="fill-[#5c625b] text-[15px] tracking-[0.2em] uppercase">
            Downtown
          </text>
          {/* North arrow */}
          <g transform="translate(940 60)" className="fill-[#1c2320]/60">
            <path d="M0 -26 L9 8 L0 2 L-9 8 Z" />
            <text y="30" textAnchor="middle" className="text-[16px] font-semibold">
              N
            </text>
          </g>
        </svg>

        {AREA_ORDER.map((area) => {
          const c = AREA_CENTERS[area];
          return (
            <button
              key={area}
              type="button"
              data-area-label
              onClick={() => search.setFilters({ area })}
              style={pinStyle({ x: c.x + LABEL_OFFSET.x, y: c.y + LABEL_OFFSET.y })}
              aria-label={`Show only homes in ${areas[area].name}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2 py-0.5 font-display text-sm whitespace-nowrap text-cream/70 transition hover:bg-white hover:text-cream sm:text-xl"
            >
              {areas[area].name}
            </button>
          );
        })}

        {shown.map(({ home, ...at }) => (
          <button
            key={home.id}
            type="button"
            data-pin
            onClick={() => onOpen(home.id)}
            onMouseEnter={() => setPreview(home)}
            onMouseLeave={() => setPreview((p) => (p?.id === home.id ? null : p))}
            onFocus={() => setPreview(home)}
            onBlur={() => setPreview((p) => (p?.id === home.id ? null : p))}
            style={pinStyle(at)}
            aria-label={`${home.title}, ${formatPrice(home.price)}, ${areas[home.area].name}. Open details`}
            className={`group absolute z-10 -translate-x-1/2 -translate-y-full hover:z-20 focus-visible:z-20 ${
              preview?.id === home.id ? "z-20" : ""
            }`}
          >
            {/* A dot on phones, a price tag from small screens up. */}
            <span className="block size-4 rounded-full border-2 border-white bg-ember shadow-md shadow-black/30 sm:hidden" />
            <span
              className={`hidden rounded-full px-3 py-1.5 text-sm font-bold whitespace-nowrap shadow-lg shadow-black/20 transition sm:block ${
                preview?.id === home.id ? "scale-110 bg-cream text-ink" : "bg-ember text-ink group-hover:bg-cream"
              }`}
            >
              {shortPrice(home.price)}
            </span>
            <span
              aria-hidden="true"
              className={`mx-auto hidden size-2.5 -translate-y-1.5 rotate-45 sm:block ${
                preview?.id === home.id ? "bg-cream" : "bg-ember group-hover:bg-cream"
              }`}
            />
          </button>
        ))}

        {/* A preview of the home under the pointer, in the open sea. */}
        {preview && (
          <div className="pointer-events-none absolute bottom-4 left-4 hidden w-64 overflow-hidden rounded-2xl bg-white shadow-2xl shadow-black/20 md:block">
            <div className="relative aspect-[16/10]">
              <Image src={preview.photos[0].src} alt="" fill sizes="256px" className="object-cover" />
            </div>
            <div className="p-4">
              <p className="font-display text-xl">{formatPrice(preview.price)}</p>
              <p className="mt-0.5 truncate text-sm font-semibold">{preview.title}</p>
              <HomeFacts home={preview} className="mt-2 text-xs" />
            </div>
          </div>
        )}
      </div>
      <p className="border-t border-line bg-white/60 px-5 py-3 text-xs text-stone">
        Not to scale. Pins show the neighborhood, not the exact address. Tap a pin for photos and details.
      </p>
    </div>
  );
}
