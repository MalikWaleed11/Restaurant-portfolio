"use client";

import { useId, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { CheckIcon } from "@/components/icons";
import { GymHeading, Intensity } from "@/components/gym/ui";
import { CLASS_ORDER, classTypes, coaches, gym, timetable, type Session } from "@/data/gym";
import type { DayKey } from "@/data/site";
import { DAY_NAMES, formatTime, zonedParts } from "@/lib/hours";
import { Flip, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import {
  describeSpots,
  endTime,
  sessionsOn,
  spotsLeft,
  toggleBooking,
  WEEK,
  type ClassFilter,
} from "@/lib/timetable";

const filters: ClassFilter[] = ["all", ...CLASS_ORDER];
const filterLabel = (f: ClassFilter) => (f === "all" ? "All" : classTypes[f].name);

// Which day it is at the gym only matters in the browser. The server renders
// Monday and the browser moves to today once it has hydrated.
const subscribeNever = () => () => {};
const todayAtGym = () => zonedParts(new Date(), gym.timeZone).day;
const noDayOnServer = () => null;

export function GymTimetable() {
  const today = useSyncExternalStore(subscribeNever, todayAtGym, noDayOnServer);
  const [picked, setPicked] = useState<DayKey | null>(null);
  const day = picked ?? today ?? "mon";
  const [filter, setFilter] = useState<ClassFilter>("all");
  const [booked, setBooked] = useState<ReadonlySet<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");

  const baseId = useId();
  const tabRefs = useRef<Partial<Record<DayKey, HTMLButtonElement | null>>>({});
  const panelRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const pillState = useRef<Flip.FlipState | null>(null);
  const changed = useRef(false);

  const sessions = sessionsOn(timetable, day, filter);

  function selectDay(next: DayKey) {
    if (next === day) return;
    if (pillRef.current) pillState.current = Flip.getState(pillRef.current);
    changed.current = true;
    setPicked(next);
  }

  function selectFilter(next: ClassFilter) {
    changed.current = true;
    setFilter(next);
  }

  function book(session: Session) {
    const next = toggleBooking(session, booked);
    const name = classTypes[session.type].name;
    const when = `${DAY_NAMES[session.day]} at ${formatTime(session.start)}`;
    setAnnouncement(
      next.has(session.id)
        ? `Booked: ${name}, ${when}. ${describeSpots(spotsLeft(session, next))}.`
        : `Cancelled your place in ${name}, ${when}.`,
    );
    setBooked(next);
  }

  // Slide the day highlight across and bring the classes in one by one.
  // Nothing is reverted between updates: reverting a finished Flip would put
  // the highlight back under the previous day.
  useGSAP(
    () => {
      if (!changed.current) return;
      const from = pillState.current;
      pillState.current = null;
      if (!window.matchMedia(MOTION_OK).matches) return;
      if (from && pillRef.current) {
        Flip.from(from, { targets: pillRef.current, duration: 0.45, ease: "power3.inOut" });
      }
      // fromTo, not from, so a class still fading in from the last change
      // ends fully visible.
      gsap.fromTo(
        "[data-session]",
        { opacity: 0, x: -16 },
        {
          opacity: 1,
          x: 0,
          duration: 0.45,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: true,
          clearProps: "opacity,transform",
        },
      );
    },
    { dependencies: [day, filter], scope: panelRef },
  );

  // Arrow keys move between days, following the WAI-ARIA tabs pattern.
  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const index = WEEK.indexOf(day);
    const next = {
      ArrowRight: (index + 1) % WEEK.length,
      ArrowLeft: (index - 1 + WEEK.length) % WEEK.length,
      Home: 0,
      End: WEEK.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    selectDay(WEEK[next]);
    tabRefs.current[WEEK[next]]?.focus();
  }

  return (
    <section id="timetable" aria-labelledby="timetable-title" className="border-y border-line bg-coal py-24 lg:py-36">
      <div className="mx-auto max-w-4xl px-6 lg:px-10">
        <GymHeading
          id="timetable-title"
          eyebrow="Timetable"
          title={
            <>
              Book your <span className="text-volt">spot.</span>
            </>
          }
        >
          Classes are capped so the coach can watch every rep. Pick a day,
          filter by class and book in one tap.
        </GymHeading>

        <div className="reveal mt-12 space-y-5">
          {/* Seven equal columns, so every day fits on a phone with no
              sideways scrolling. */}
          <div
            role="tablist"
            aria-label="Day of the week"
            className="grid grid-cols-7 gap-0.5 rounded-full border border-line bg-ink p-1 sm:gap-1 sm:p-1.5"
          >
            {WEEK.map((key) => {
              const selected = key === day;
              return (
                <button
                  key={key}
                  ref={(el) => {
                    tabRefs.current[key] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`${baseId}-tab-${key}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectDay(key)}
                  onKeyDown={onTabKeyDown}
                  className={`relative isolate flex min-h-11 min-w-0 flex-col items-center justify-center gap-1 rounded-full pt-2 pb-1.5 text-xs font-bold uppercase transition-colors duration-500 min-[22rem]:text-sm sm:tracking-wide ${
                    selected ? "text-ink" : "text-cream/70 hover:text-cream"
                  }`}
                >
                  {selected && (
                    <span
                      ref={pillRef}
                      data-flip-id="day-pill"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-volt"
                    />
                  )}
                  <span aria-hidden="true">{DAY_NAMES[key].slice(0, 3)}</span>
                  <span className="sr-only">
                    {DAY_NAMES[key]}
                    {key === today && " (today)"}
                  </span>
                  {/* A dot under today, so every tab stays the same width. */}
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${
                      key !== today ? "bg-transparent" : selected ? "bg-ink" : "bg-volt"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <fieldset className="flex flex-wrap gap-2">
            <legend className="sr-only">Show classes</legend>
            {filters.map((f) => {
              const on = f === filter;
              const count = sessionsOn(timetable, day, f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => selectFilter(f)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                    on
                      ? "border-volt bg-volt/15 text-volt"
                      : "border-line text-stone hover:border-cream/40 hover:text-cream"
                  }`}
                >
                  {filterLabel(f)}
                  <span className="text-xs tabular-nums opacity-70">{count}</span>
                </button>
              );
            })}
          </fieldset>
        </div>

        <div
          ref={panelRef}
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${day}`}
          className="mt-8"
        >
          {sessions.length > 0 ? (
            <ul key={`${day}-${filter}`} className="space-y-3">
              {sessions.map((s) => (
                <SessionRow key={s.id} session={s} booked={booked} onBook={book} />
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-line px-6 py-12 text-center">
              <p className="font-display text-3xl uppercase">
                No {filterLabel(filter)} on {DAY_NAMES[day]}
              </p>
              <p className="mt-2 text-stone">Try another day, or see every class.</p>
              <button type="button" onClick={() => selectFilter("all")} className="btn btn-ghost mt-6">
                Show all classes
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-stone">
          <p aria-live="polite" className="font-semibold text-volt">
            {announcement}
          </p>
          <p>
            {booked.size > 0
              ? `${booked.size} ${booked.size === 1 ? "class" : "classes"} booked. `
              : ""}
            Demo site: bookings stay on this page.
          </p>
        </div>
      </div>
    </section>
  );
}

function SessionRow({
  session,
  booked,
  onBook,
}: {
  session: Session;
  booked: ReadonlySet<string>;
  onBook: (s: Session) => void;
}) {
  const info = classTypes[session.type];
  const coach = coaches[session.coach];
  const left = spotsLeft(session, booked);
  const isBooked = booked.has(session.id);
  const full = left === 0 && !isBooked;
  const [clock, suffix] = formatTime(session.start).split(" ");
  const label = `${info.name} at ${formatTime(session.start)} on ${DAY_NAMES[session.day]}`;

  return (
    <li
      data-session
      className={`flex items-center gap-4 rounded-2xl border p-4 transition-colors sm:gap-6 sm:p-5 ${
        isBooked ? "border-volt/60 bg-volt/[0.07]" : "border-line bg-ink"
      }`}
    >
      <div className="w-[4.5rem] shrink-0 sm:w-24">
        <p className="font-display text-3xl leading-none tabular-nums sm:text-4xl">
          {clock}
          <span className="ml-0.5 align-top text-xs tracking-wider text-stone">{suffix}</span>
        </p>
        <p className="mt-1 text-xs text-stone">to {formatTime(endTime(session.start, info.minutes))}</p>
      </div>

      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-display text-2xl leading-none uppercase sm:text-3xl">{info.name}</span>
          <Intensity level={info.intensity} className="text-xs" />
        </p>
        <p className="mt-1 truncate text-sm text-stone">
          with {coach.name.split(" ")[0]} · {info.minutes} min
        </p>
        <p className={`mt-1 text-xs font-bold tracking-wide uppercase ${left <= 3 ? "text-volt" : "text-stone"}`}>
          {describeSpots(left)}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onBook(session)}
        disabled={full}
        aria-pressed={isBooked}
        aria-label={isBooked ? `Cancel booking: ${label}` : `Book ${label}`}
        className={`btn shrink-0 !px-4 !py-2.5 uppercase ${
          isBooked ? "bg-volt text-ink hover:bg-cream" : full ? "border border-line text-stone" : "btn-ghost"
        }`}
      >
        {isBooked ? (
          <>
            <CheckIcon /> Booked
          </>
        ) : full ? (
          "Full"
        ) : (
          "Book"
        )}
      </button>
    </li>
  );
}
