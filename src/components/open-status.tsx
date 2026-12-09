"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";
import {
  DAY_KEYS,
  DAY_NAMES,
  describeOpenStatus,
  formatTime,
  getOpenStatus,
  zonedParts,
  type OpenStatus,
  type WeeklyHours,
} from "@/lib/hours";

/** Whose hours to show. The restaurant's, unless a page passes its own. */
type Schedule = { hours?: WeeklyHours; timeZone?: string };

/**
 * "Open now" depends on the visitor's clock, so it can't be part of the
 * static HTML. It renders a neutral placeholder on the server and fills in
 * after hydration, re-checking every minute.
 */
export function useOpenStatus({ hours = site.hours, timeZone = site.timeZone }: Schedule = {}) {
  const [status, setStatus] = useState<OpenStatus | null>(null);

  useEffect(() => {
    const update = () => setStatus(getOpenStatus(new Date(), hours, timeZone));
    const first = setTimeout(update, 0);
    const timer = setInterval(update, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [hours, timeZone]);

  return status;
}

export function OpenStatusBadge({
  className = "",
  ...schedule
}: { className?: string } & Schedule) {
  const status = useOpenStatus(schedule);

  return (
    <p
      className={`inline-flex items-center gap-2.5 rounded-full border border-line bg-ink/50 px-4 py-2 text-sm backdrop-blur ${className}`}
      aria-live="polite"
    >
      <span className="relative flex size-2.5">
        {status?.isOpen && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-thyme opacity-60 motion-reduce:hidden" />
        )}
        <span
          className={`relative inline-flex size-2.5 rounded-full ${
            status === null ? "bg-stone/50" : status.isOpen ? "bg-thyme" : "bg-ember"
          }`}
        />
      </span>
      <span className="min-w-[15ch]">
        {status ? describeOpenStatus(status) : "Checking today's hours…"}
      </span>
    </p>
  );
}

// Monday-first reads more naturally on an hours table.
const weekOrder = [...DAY_KEYS.slice(1), DAY_KEYS[0]];

/** Weekly hours, with today's row highlighted once we know the visitor's time. */
export function HoursTable({ hours = site.hours, timeZone = site.timeZone }: Schedule = {}) {
  const [today, setToday] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setToday(zonedParts(new Date(), timeZone).day), 0);
    return () => clearTimeout(timer);
  }, [timeZone]);

  return (
    <table className="mt-6 w-full text-sm">
      <caption className="sr-only">Opening hours</caption>
      <tbody>
        {weekOrder.map((day) => {
          const services = hours[day];
          const isToday = day === today;
          return (
            <tr
              key={day}
              className={`border-b border-line last:border-0 ${isToday ? "text-ember" : ""}`}
              aria-current={isToday ? "date" : undefined}
            >
              <th scope="row" className="py-3 text-left font-medium">
                {DAY_NAMES[day]}
                {isToday && <span className="sr-only"> (today)</span>}
              </th>
              <td className={`py-3 text-right ${isToday ? "" : "text-stone"}`}>
                {services.length === 0
                  ? "Closed"
                  : services.map((s) => (
                      <span key={s.open} className="block">
                        {s.label && <span className="text-xs opacity-70">{s.label} </span>}
                        {formatTime(s.open)} – {formatTime(s.close)}
                      </span>
                    ))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
