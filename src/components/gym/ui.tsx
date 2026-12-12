import type { ReactNode } from "react";
import { BoltIcon } from "@/components/icons";
import { gym } from "@/data/gym";

export function GymLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="grid size-8 -skew-x-12 place-items-center rounded-md bg-volt text-lg text-ink">
        <BoltIcon className="skew-x-12" strokeWidth={2.2} />
      </span>
      <span className="font-display text-2xl tracking-wide uppercase">{gym.name}</span>
    </span>
  );
}

/** Section heading in the gym's poster style. */
export function GymHeading({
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
      <p data-scramble className="eyebrow reveal">
        {eyebrow}
      </p>
      <h2
        id={id}
        data-split
        className="mt-4 font-display text-5xl leading-[0.92] text-balance uppercase sm:text-7xl"
      >
        {title}
      </h2>
      {children &&
        (scrub ? (
          <p data-scrub className="mt-6 max-w-2xl text-xl leading-snug font-semibold text-pretty text-cream sm:text-2xl">
            {children}
          </p>
        ) : (
          <p className="reveal mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-stone">{children}</p>
        ))}
    </div>
  );
}

/** Five bolts, filled up to the class's intensity. */
export function Intensity({ level, className = "" }: { level: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`}>
      <span className="sr-only">Intensity {level} out of 5</span>
      {[1, 2, 3, 4, 5].map((n) => (
        <BoltIcon
          key={n}
          aria-hidden="true"
          strokeWidth={2}
          className={n <= level ? "fill-current text-volt" : "text-cream/25"}
        />
      ))}
    </span>
  );
}
