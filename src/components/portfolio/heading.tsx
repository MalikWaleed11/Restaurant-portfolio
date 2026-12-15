import type { ReactNode } from "react";
import { PixelIcon, type PixelIconName } from "./pixel-icon";

/**
 * A portfolio section's heading: a pixel drawing, a small label in a box,
 * the headline, and (on wide screens, to the right) a short note.
 */
export function StudioHeading({
  id,
  icon,
  label,
  title,
  note,
  center = false,
}: {
  id: string;
  icon: PixelIconName;
  label: string;
  title: ReactNode;
  note?: ReactNode;
  center?: boolean;
}) {
  return (
    <div
      className={
        center
          ? "mx-auto flex max-w-3xl flex-col items-center text-center"
          : "grid gap-6 lg:grid-cols-[1fr_minmax(0,20rem)] lg:items-end lg:gap-16"
      }
    >
      <div className={center ? "flex flex-col items-center" : ""}>
        <PixelIcon name={icon} className="reveal" />
        <p className="chip reveal mt-5">{label}</p>
        <h2
          id={id}
          data-split
          className="mt-5 font-display text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] text-balance"
        >
          {title}
        </h2>
      </div>
      {note && (
        <p className={`reveal text-pretty text-stone ${center ? "mt-5 max-w-xl text-lg" : "max-w-md leading-relaxed lg:pb-2"}`}>
          {note}
        </p>
      )}
    </div>
  );
}
