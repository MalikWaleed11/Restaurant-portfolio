import type { ReactNode } from "react";
import { FlameIcon } from "@/components/icons";
import { site } from "@/data/site";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <FlameIcon className="animate-flicker text-2xl text-ember" />
      <span className="font-display text-xl tracking-tight">
        {site.name.split(" & ")[0]}
        <span className="text-ember italic"> &amp; </span>
        {site.name.split(" & ")[1]}
      </span>
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  align = "left",
  id,
  scrub = false,
}: {
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  id?: string;
  /** Make the intro text larger, lighting up word by word as it scrolls past. */
  scrub?: boolean;
}) {
  const centered = align === "center";
  return (
    <div className={`max-w-2xl ${centered ? "mx-auto text-center" : ""}`}>
      <p className="eyebrow reveal">{eyebrow}</p>
      <h2
        id={id}
        data-split
        className="mt-4 font-display text-4xl leading-[1.05] font-light text-balance sm:text-5xl"
      >
        {title}
      </h2>
      {children &&
        (scrub ? (
          <p data-scrub className="mt-6 text-xl leading-snug text-pretty text-cream sm:text-2xl">
            {children}
          </p>
        ) : (
          <p className="reveal mt-5 text-lg leading-relaxed text-pretty text-stone">{children}</p>
        ))}
    </div>
  );
}
