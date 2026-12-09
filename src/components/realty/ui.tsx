import type { ReactNode } from "react";
import { AreaIcon, BathIcon, BedIcon, HomeIcon } from "@/components/icons";
import type { Listing } from "@/data/realty";
import { plural } from "@/lib/listings";

export function RealtyLogo({
  className = "",
  onPhoto = false,
}: {
  className?: string;
  /** Over the dark hero photo the brown ampersand needs a lighter tint. */
  onPhoto?: boolean;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="grid size-9 place-items-center rounded-xl bg-ember text-xl text-ink">
        <HomeIcon strokeWidth={2} />
      </span>
      <span className="font-display text-2xl leading-none tracking-tight">
        Marlow{" "}
        <em className={onPhoto ? "text-[#e0a96d]" : "text-thyme"}>&amp;</em>{" "}
        Reed
      </span>
    </span>
  );
}

/** Section heading in the agency's editorial style. */
export function RealtyHeading({
  eyebrow,
  title,
  children,
  id,
  align = "left",
  scrub = false,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  id?: string;
  align?: "left" | "center";
  /** Make the intro text larger, lighting up word by word as it scrolls past. */
  scrub?: boolean;
}) {
  const centered = align === "center";
  return (
    <div className={`max-w-3xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className="eyebrow reveal">{eyebrow}</p>
      <h2
        id={id}
        tabIndex={-1}
        data-split
        className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-balance outline-none sm:text-6xl lg:text-7xl"
      >
        {title}
      </h2>
      {children &&
        (scrub ? (
          <p data-scrub className="mt-6 max-w-2xl text-xl leading-snug text-pretty text-cream sm:text-2xl">
            {children}
          </p>
        ) : (
          <p className="reveal mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-stone">{children}</p>
        ))}
    </div>
  );
}

/** Beds, baths and floor area, with icons. */
export function HomeFacts({ home, className = "" }: { home: Listing; className?: string }) {
  const facts = [
    { icon: BedIcon, text: plural(home.beds, "bed") },
    { icon: BathIcon, text: plural(home.baths, "bath") },
    { icon: AreaIcon, text: `${home.sqft.toLocaleString("en-US")} sq ft` },
  ];
  return (
    <ul className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone ${className}`}>
      {facts.map(({ icon: Icon, text }) => (
        <li key={text} className="inline-flex items-center gap-1.5">
          <Icon aria-hidden="true" className="text-base text-cream/70" />
          {text}
        </li>
      ))}
    </ul>
  );
}

/** "New", "Price drop" or "Under offer", on a photo. */
export function HomeBadge({ badge }: { badge: NonNullable<Listing["badge"]> }) {
  const tone =
    badge === "Under offer"
      ? "bg-cream text-ink"
      : badge === "Price drop"
        ? "bg-thyme text-ink"
        : "bg-ember text-ink";
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold tracking-wide ${tone}`}>
      {badge}
    </span>
  );
}
