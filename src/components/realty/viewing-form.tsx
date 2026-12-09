"use client";

import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { requestViewing, type ViewingState } from "@/app/work/marlow-reed/actions";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { search, useSearch } from "@/components/realty/store";
import { agency, ANY_HOME, AREA_ORDER, areas, listings, VIEWING_TIMES } from "@/data/realty";
import { shortPrice } from "@/lib/listings";
import { viewingDateRange, type ViewingField } from "@/lib/viewing";

const initialState: ViewingState = { status: "idle" };

const timeHints: Record<(typeof VIEWING_TIMES)[number], string> = {
  Morning: "9 AM – noon",
  Afternoon: "noon – 4 PM",
  Evening: "4 – 7 PM",
};

// The bookable dates depend on today in San Diego, which only the browser
// knows at view time (the page itself is prerendered). A string keeps the
// snapshot stable between renders.
const subscribeNever = () => () => {};
const dateRange = () => {
  const { first, last } = viewingDateRange(new Date(), agency.timeZone);
  return `${first}|${last}`;
};

export function ViewingForm() {
  // Changing the key remounts the form: a clean slate for another request.
  const [formKey, setFormKey] = useState(0);
  return (
    <div className="rounded-[2rem] border border-line bg-white p-6 shadow-xl shadow-black/5 sm:p-10">
      <Form
        key={formKey}
        onReset={() => {
          search.setViewingHome("");
          setFormKey((k) => k + 1);
        }}
      />
    </div>
  );
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(requestViewing, initialState);
  const { viewingHome } = useSearch();
  const range = useSyncExternalStore(subscribeNever, dateRange, () => null);
  const [minDate, maxDate] = range ? range.split("|") : [undefined, undefined];
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const homeRef = useRef<HTMLSelectElement>(null);
  const values = state.status === "error" ? state.values : undefined;
  const errors = state.status === "error" ? state.errors : {};

  // React resets the form after every attempt, and that empties this select
  // too even though it's controlled. Put the chosen home back.
  useEffect(() => {
    if (homeRef.current) homeRef.current.value = viewingHome;
  }, [state, viewingHome]);

  // After a failed attempt, put the cursor in the first field that needs fixing.
  useEffect(() => {
    if (state.status !== "error") return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid], [data-invalid] input")?.focus();
  }, [state]);

  if (state.status === "success") return <Confirmation {...state} onReset={onReset} />;

  const invalid = (name: ViewingField) =>
    errors[name] ? { "aria-invalid": true as const, "aria-describedby": `${id}-${name}-error` } : {};

  const errorText = (name: ViewingField) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="mt-2 text-sm font-semibold text-red-700">
        {errors[name]}
      </p>
    );

  const label = "mb-2 block text-sm font-semibold";

  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-5 sm:grid-cols-2">
      <h3 className="font-display text-4xl tracking-tight sm:col-span-2">Request a viewing</h3>

      {state.status === "error" && (
        <p role="alert" className="rounded-xl border border-red-700/30 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 sm:col-span-2">
          {state.message}
        </p>
      )}

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-home`} className={label}>
          Which home?
        </label>
        <select
          ref={homeRef}
          id={`${id}-home`}
          name="home"
          value={viewingHome}
          onChange={(e) => search.setViewingHome(e.target.value)}
          className="field !bg-white"
          {...invalid("home")}
        >
          <option value="" disabled>
            Choose a home…
          </option>
          <option value={ANY_HOME}>Not sure yet: talk to an agent</option>
          {AREA_ORDER.map((area) => (
            <optgroup key={area} label={areas[area].name}>
              {listings
                .filter((l) => l.area === area)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} · {shortPrice(l.price)}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {errorText("home")}
      </div>

      <div>
        <label htmlFor={`${id}-date`} className={label}>
          Day
        </label>
        <input
          id={`${id}-date`}
          name="date"
          type="date"
          min={minDate}
          max={maxDate}
          required
          defaultValue={values?.date}
          className="field !bg-white"
          {...invalid("date")}
        />
        {errorText("date") ?? <p className="mt-2 text-xs text-stone">Monday to Saturday</p>}
      </div>

      <fieldset
        aria-describedby={errors.time ? `${id}-time-error` : undefined}
        data-invalid={errors.time ? true : undefined}
      >
        <legend className={label}>Time of day</legend>
        <div className="grid grid-cols-3 gap-2">
          {VIEWING_TIMES.map((time) => (
            <label
              key={time}
              className="cursor-pointer rounded-xl border border-line px-2 py-2 text-center text-sm font-semibold transition hover:border-cream/40 has-checked:border-ember has-checked:bg-ember has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ember"
            >
              <input
                type="radio"
                name="time"
                value={time}
                defaultChecked={values?.time === time}
                className="sr-only"
              />
              {time}
              <span className="block text-[0.7rem] font-normal opacity-75">{timeHints[time]}</span>
            </label>
          ))}
        </div>
        {errorText("time")}
      </fieldset>

      <div>
        <label htmlFor={`${id}-name`} className={label}>
          Your name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          type="text"
          autoComplete="name"
          maxLength={80}
          required
          defaultValue={values?.name}
          placeholder="Jordan Lee"
          className="field !bg-white"
          {...invalid("name")}
        />
        {errorText("name")}
      </div>

      <div>
        <label htmlFor={`${id}-email`} className={label}>
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={values?.email}
          placeholder="you@example.com"
          className="field !bg-white"
          {...invalid("email")}
        />
        {errorText("email")}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-phone`} className={label}>
          Phone <span className="font-normal text-stone">(optional)</span>
        </label>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={values?.phone}
          placeholder="(619) 555-0100"
          className="field !bg-white"
          {...invalid("phone")}
        />
        {errorText("phone")}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-message`} className={label}>
          Anything we should know? <span className="font-normal text-stone">(optional)</span>
        </label>
        <textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          maxLength={1000}
          defaultValue={values?.message}
          placeholder="Pre-approved, need a garage, bringing the dog…"
          className="field !bg-white resize-y"
          {...invalid("message")}
        />
        {errorText("message")}
      </div>

      {/* Hidden from people; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-stone">We only use your details to arrange the viewing.</p>
        <button type="submit" disabled={pending} className="btn btn-primary group min-w-52 py-3.5 text-base">
          {pending ? "Sending…" : "Request viewing"}
          {!pending && <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />}
        </button>
      </div>
    </form>
  );
}

function Confirmation({
  reference,
  name,
  home,
  when,
  agent,
  onReset,
}: Extract<ViewingState, { status: "success" }> & { onReset: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so screen readers announce it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div role="status" className="text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-ember text-3xl text-ink">
        <CheckIcon strokeWidth={2.4} />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 font-display text-5xl tracking-tight outline-none">
        You&apos;re booked in, {name}!
      </h3>
      <p className="mx-auto mt-3 max-w-sm text-pretty text-stone">
        {agent} will call or email to confirm within a working day.
      </p>

      <dl className="mx-auto mt-8 max-w-md divide-y divide-line rounded-2xl bg-coal px-6 text-left text-sm">
        <div className="flex gap-4 py-4">
          <dt className="w-20 shrink-0 text-stone">Home</dt>
          <dd className="font-semibold">{home}</dd>
        </div>
        <div className="flex gap-4 py-4">
          <dt className="w-20 shrink-0 text-stone">When</dt>
          <dd className="font-semibold">{when}</dd>
        </div>
        <div className="flex gap-4 py-4">
          <dt className="w-20 shrink-0 text-stone">Reference</dt>
          <dd className="font-semibold tracking-wider">{reference}</dd>
        </div>
      </dl>

      <button type="button" onClick={onReset} className="btn btn-ghost mt-8">
        Book another viewing
      </button>
    </div>
  );
}
