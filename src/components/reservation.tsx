"use client";

import Image from "next/image";
import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import terrace from "@/assets/images/terrace.jpg";
import { requestReservation, type ReservationState } from "@/app/actions";
import { CheckIcon, ClockIcon, FlameIcon, PhoneIcon } from "@/components/icons";
import { site } from "@/data/site";
import { tasting } from "@/data/tasting";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import {
  addDays,
  DAY_NAMES,
  dayKeyFromISODate,
  formatTime,
  getTimeSlots,
  zonedParts,
} from "@/lib/hours";
import {
  BOOKING_WINDOW_DAYS,
  MAX_PARTY_SIZE,
  OCCASIONS,
  type ReservationField,
} from "@/lib/reservation";
import { clampGuests, TASTING_EVENT, tastingNote, withTastingNote, type TastingChoice } from "@/lib/tasting";

const initialState: ReservationState = { status: "idle" };

export function Reservation() {
  // Changing the key remounts the form, which is the simplest way to start
  // a fresh booking after a successful one.
  const [formKey, setFormKey] = useState(0);

  return (
    <section
      id="reserve"
      aria-labelledby="reserve-title"
      className="relative py-24 lg:py-36"
    >
      <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[5fr_7fr] lg:px-10">
        <div
          data-clip
          data-parallax
          className="grain relative flex min-h-[28rem] flex-col justify-end overflow-hidden rounded-[2rem] p-8 sm:p-10"
        >
          <Image
            src={terrace}
            alt="The covered terrace set for dinner beside the water"
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink from-25% via-ink/80 to-ink/20" />
          <div className="relative z-10">
            <p className="eyebrow">Reservations</p>
            <h2
              id="reserve-title"
              className="mt-4 font-display text-4xl leading-[1.05] sm:text-5xl"
            >
              Save yourself a seat by the fire
            </h2>
            <ul className="mt-8 space-y-3 text-cream/85">
              <li className="flex gap-3">
                <ClockIcon className="mt-1 shrink-0 text-ember" />
                Bookings open {BOOKING_WINDOW_DAYS} days ahead. We hold tables
                for 15 minutes.
              </li>
              <li className="flex gap-3">
                <PhoneIcon className="mt-1 shrink-0 text-ember" />
                <span>
                  Parties over {MAX_PARTY_SIZE}? Call us on{" "}
                  <a href={`tel:${site.phone.replace(/\D/g, "")}`} className="underline decoration-ember underline-offset-4">
                    {site.phone}
                  </a>
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="reveal rounded-[2rem] border border-line bg-coal p-6 sm:p-10">
          <ReservationForm key={formKey} onReset={() => setFormKey((k) => k + 1)} />
        </div>
      </div>
    </section>
  );
}

function ReservationForm({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(requestReservation, initialState);
  const values = state.status === "error" ? state.values : undefined;
  const errors = state.status === "error" ? state.errors : {};

  // Date, time and party size are controlled because the available
  // seatings depend on which day is picked.
  const [date, setDate] = useState(values?.date ?? "");
  const [time, setTime] = useState(values?.time ?? "");
  const [today, setToday] = useState<{ date: string; minutes: number } | null>(null);

  // "Today" depends on the clock, so read it after hydration.
  useEffect(() => {
    const timer = setTimeout(() => setToday(zonedParts(new Date(), site.timeZone)), 0);
    return () => clearTimeout(timer);
  }, []);

  // React resets the form after every attempt, and that empties the time
  // select too even though it's controlled. Put the chosen time back.
  const timeRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (timeRef.current) timeRef.current.value = time;
  }, [state, time]);

  // "Book the tasting menu" (tasting-menu.tsx) sends the guest count and
  // wine choice here: set the guests and add a line to the notes.
  const formRef = useRef<HTMLFormElement>(null);
  const [tastingFor, setTastingFor] = useState<TastingChoice | null>(null);
  useEffect(() => {
    function onTasting(e: Event) {
      const choice = (e as CustomEvent<TastingChoice>).detail;
      const form = formRef.current;
      if (!form) return;
      const guests = form.elements.namedItem("guests");
      if (guests instanceof HTMLSelectElement) guests.value = String(clampGuests(choice.guests));
      const notes = form.elements.namedItem("notes");
      if (notes instanceof HTMLTextAreaElement) notes.value = withTastingNote(notes.value, tastingNote(choice));
      setTastingFor(choice);
    }
    window.addEventListener(TASTING_EVENT, onTasting);
    return () => window.removeEventListener(TASTING_EVENT, onTasting);
  }, []);

  if (state.status === "success") {
    return <Confirmation state={state} onReset={onReset} />;
  }

  const closed = date !== "" && site.hours[dayKeyFromISODate(date)].length === 0;
  const slots = date
    ? getTimeSlots(date, site.hours).filter((slot) => {
        if (!today || date !== today.date) return true;
        const [h, m] = slot.split(":").map(Number);
        return h * 60 + m - today.minutes >= 60;
      })
    : [];

  return (
    <form ref={formRef} action={formAction} className="grid gap-5 sm:grid-cols-6">
      <div className="sm:col-span-6">
        <h3 className="font-display text-2xl">Request a table</h3>
        <p className="mt-1 text-sm text-stone">
          We&apos;ll confirm by email within the hour.
        </p>
      </div>

      {tastingFor && (
        <p
          role="status"
          className="flex items-start gap-3 rounded-xl border border-ember/40 bg-ember/10 px-4 py-3 text-sm text-cream sm:col-span-6"
        >
          <FlameIcon className="mt-0.5 shrink-0 text-base text-ember" />
          <span>
            {tastingNote(tastingFor)} We&apos;ve added it to your notes. It&apos;s
            served {tasting.nights}.
          </span>
        </p>
      )}

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200 sm:col-span-6"
        >
          {state.message}
        </p>
      )}

      <Field label="Date" name="date" error={errors.date} className="sm:col-span-2"
        hint={closed ? `We're closed on ${DAY_NAMES[dayKeyFromISODate(date)]}s.` : undefined}>
        {(props) => (
          <input
            {...props}
            type="date"
            required
            value={date}
            min={today?.date}
            max={today ? addDays(today.date, BOOKING_WINDOW_DAYS) : undefined}
            onChange={(e) => {
              setDate(e.target.value);
              setTime("");
            }}
          />
        )}
      </Field>

      <Field label="Time" name="time" error={errors.time} className="sm:col-span-2">
        {(props) => (
          <select
            {...props}
            ref={timeRef}
            required
            value={time}
            onChange={(e) => setTime(e.target.value)}
            disabled={!date || closed || slots.length === 0}
          >
            <option value="" disabled>
              {!date
                ? "Pick a date first"
                : closed
                  ? "Closed that day"
                  : slots.length
                    ? "Select a time"
                    : "No seatings left"}
            </option>
            {slots.map((slot) => (
              <option key={slot} value={slot}>
                {formatTime(slot)}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Guests" name="guests" error={errors.guests} className="sm:col-span-2">
        {(props) => (
          <select {...props} required defaultValue={values?.guests ?? "2"}>
            {Array.from({ length: MAX_PARTY_SIZE }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "guest" : "guests"}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Full name" name="name" error={errors.name} className="sm:col-span-6">
        {(props) => (
          <input {...props} required autoComplete="name" minLength={2} maxLength={80}
            defaultValue={values?.name} placeholder="Jamie Rivera" />
        )}
      </Field>

      <Field label="Email" name="email" error={errors.email} className="sm:col-span-3">
        {(props) => (
          <input {...props} type="email" required autoComplete="email"
            defaultValue={values?.email} placeholder="you@example.com" />
        )}
      </Field>

      <Field label="Phone" name="phone" optional error={errors.phone} className="sm:col-span-3">
        {(props) => (
          <input {...props} type="tel" autoComplete="tel" defaultValue={values?.phone}
            placeholder="(503) 555-0100" />
        )}
      </Field>

      <Field label="Occasion" name="occasion" optional className="sm:col-span-6">
        {(props) => (
          <select {...props} defaultValue={values?.occasion ?? "None"}>
            {OCCASIONS.map((o) => (
              <option key={o} value={o}>
                {o === "None" ? "Just dinner" : o}
              </option>
            ))}
          </select>
        )}
      </Field>

      <Field label="Notes for the kitchen" name="notes" optional error={errors.notes} className="sm:col-span-6">
        {(props) => (
          <textarea {...props} rows={3} maxLength={500} defaultValue={values?.notes}
            placeholder="Allergies, accessibility needs, a surprise to plan…" />
        )}
      </Field>

      {/* Honeypot field, hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-4 sm:col-span-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone">
          Demo form — no real booking is made.
        </p>
        <button type="submit" className="btn btn-primary min-w-48" disabled={pending}>
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Checking availability…
            </>
          ) : (
            "Request booking"
          )}
        </button>
      </div>
    </form>
  );
}

type FieldControlProps = {
  id: string;
  name: ReservationField;
  className: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

function Field({
  label,
  name,
  error,
  hint,
  optional,
  className = "",
  children,
}: {
  label: string;
  name: ReservationField;
  error?: string;
  hint?: string;
  optional?: boolean;
  className?: string;
  children: (props: FieldControlProps) => ReactNode;
}) {
  const id = useId();
  const message = error ?? hint;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex justify-between text-sm font-medium">
        {label}
        {optional && <span className="font-normal text-stone">Optional</span>}
      </label>
      {children({
        id,
        name,
        className: "field",
        ...(error && { "aria-invalid": true }),
        ...(message && { "aria-describedby": `${id}-message` }),
      })}
      {message && (
        <p id={`${id}-message`} className={`mt-2 text-sm ${error ? "text-red-300" : "text-stone"}`}>
          {message}
        </p>
      )}
    </div>
  );
}

function Confirmation({
  state,
  onReset,
}: {
  state: Extract<ReservationState, { status: "success" }>;
  onReset: () => void;
}) {
  const { reservation: r, confirmation } = state;
  const ref = useRef<HTMLDivElement>(null);

  // A small celebration: the tick pops in, then the details follow.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-tick]", { scale: 0, rotate: -90, duration: 0.7, ease: "back.out(2.2)" })
          .from("[data-tick] svg", { scale: 0, duration: 0.4 }, "-=0.25")
          .from("[data-confirm-line]", { opacity: 0, y: 16, duration: 0.6, stagger: 0.08 }, "-=0.2");
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const dayName = DAY_NAMES[dayKeyFromISODate(r.date)];
  const [, month, day] = r.date.split("-").map(Number);
  const monthName = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(2000, month - 1, 1)),
  );

  return (
    <div
      ref={ref}
      role="status"
      className="flex h-full flex-col items-center justify-center py-10 text-center"
    >
      <span data-tick className="grid size-16 place-items-center rounded-full bg-thyme/15 text-3xl text-thyme">
        <CheckIcon />
      </span>
      <h3 data-confirm-line className="mt-6 font-display text-3xl">You&apos;re on the list, {r.name.split(" ")[0]}!</h3>
      <p data-confirm-line className="mt-3 max-w-md text-stone">
        We&apos;ve received your request for{" "}
        <strong className="text-cream">
          {r.guests} {r.guests === 1 ? "guest" : "guests"}
        </strong>{" "}
        on{" "}
        <strong className="text-cream">
          {dayName}, {monthName} {day} at {formatTime(r.time)}
        </strong>
        . A confirmation will be sent to {r.email}.
      </p>
      <p data-confirm-line className="mt-6 rounded-full border border-line px-5 py-2 font-mono text-sm tracking-widest">
        Ref&nbsp;<span className="text-ember">{confirmation}</span>
      </p>
      <div data-confirm-line>
        <button type="button" onClick={onReset} className="btn btn-ghost mt-8">
          Make another booking
        </button>
      </div>
    </div>
  );
}
