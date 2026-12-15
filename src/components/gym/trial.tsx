"use client";

import Image from "next/image";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import trialImage from "@/assets/gym/trial.jpg";
import { claimFreeWeek, type TrialState } from "@/app/work/volt/actions";
import { ArrowRightIcon, BoltIcon, CheckIcon } from "@/components/icons";
import { gym, TRIAL_GOALS, TRIAL_STARTS } from "@/data/gym";
import { PassCard } from "@/components/gym/pass-card";
import { GOAL_EVENT } from "@/lib/plan-finder";
import type { TrialField } from "@/lib/trial";

const initialState: TrialState = { status: "idle" };

const perks = ["Any class, any day, for 7 days", "A coach to show you around", "No card, no catch"];

export function GymTrial() {
  // Changing the key remounts the form: a clean slate for another sign-up.
  const [formKey, setFormKey] = useState(0);

  return (
    <section id="trial" aria-labelledby="trial-title" className="grain relative isolate overflow-hidden py-24 lg:py-36">
      <Image
        src={trialImage}
        alt=""
        fill
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover object-[50%_60%] opacity-70"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-b from-ink via-ink/60 to-ink" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgb(198_244_50/0.16),transparent_55%)]"
      />

      <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 lg:grid-cols-[5fr_6fr] lg:gap-20 lg:px-10">
        <div>
          <p className="eyebrow reveal">Free week</p>
          <h2
            id="trial-title"
            data-split
            className="mt-4 font-display text-6xl leading-[0.88] text-balance uppercase sm:text-8xl"
          >
            Your first week is <span className="text-volt">on us.</span>
          </h2>
          <ul className="mt-8 space-y-3">
            {perks.map((perk) => (
              <li key={perk} className="reveal flex items-center gap-3 text-lg">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-volt/15 text-volt">
                  <BoltIcon className="fill-current" />
                </span>
                {perk}
              </li>
            ))}
          </ul>
          <PassCard />
        </div>

        <div className="reveal rounded-[2rem] border border-line bg-ink/85 p-6 backdrop-blur-md sm:p-10">
          <TrialForm key={formKey} onReset={() => setFormKey((k) => k + 1)} />
        </div>
      </div>
    </section>
  );
}

function TrialForm({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(claimFreeWeek, initialState);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const values = state.status === "error" ? state.values : undefined;
  const errors = state.status === "error" ? state.errors : {};

  // The plan finder can pick the goal for them.
  const goalRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    const pick = (event: Event) => {
      const goal = (event as CustomEvent<string>).detail;
      if (goalRef.current && (TRIAL_GOALS as readonly string[]).includes(goal)) goalRef.current.value = goal;
    };
    window.addEventListener(GOAL_EVENT, pick);
    return () => window.removeEventListener(GOAL_EVENT, pick);
  }, []);

  // React resets the form after each submit, which clears a select: put the
  // goal back after a failed attempt.
  const keptGoal = values?.goal;
  useEffect(() => {
    if (goalRef.current && keptGoal) goalRef.current.value = keptGoal;
  }, [state, keptGoal]);

  // After a failed attempt, put the cursor in the first field that needs fixing.
  useEffect(() => {
    if (state.status !== "error") return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid], [data-invalid] input")?.focus();
  }, [state]);

  if (state.status === "success") {
    return <Pass pass={state.pass} name={state.name} start={state.start} onReset={onReset} />;
  }

  const invalid = (name: TrialField) =>
    errors[name]
      ? { "aria-invalid": true as const, "aria-describedby": `${id}-${name}-error` }
      : {};

  const errorText = (name: TrialField) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="mt-2 text-sm text-red-300">
        {errors[name]}
      </p>
    );

  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-5 sm:grid-cols-2">
      <h3 className="font-display text-3xl uppercase sm:col-span-2">Claim your free week</h3>

      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200 sm:col-span-2"
        >
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor={`${id}-name`} className="mb-2 block text-sm font-semibold">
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
          placeholder="Sam Lee"
          className="field"
          {...invalid("name")}
        />
        {errorText("name")}
      </div>

      <div>
        <label htmlFor={`${id}-email`} className="mb-2 block text-sm font-semibold">
          Email
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          required
          defaultValue={values?.email}
          placeholder="you@example.com"
          className="field"
          {...invalid("email")}
        />
        {errorText("email")}
      </div>

      <div>
        <label htmlFor={`${id}-phone`} className="mb-2 block text-sm font-semibold">
          Phone <span className="font-normal text-stone">(optional)</span>
        </label>
        <input
          id={`${id}-phone`}
          name="phone"
          type="tel"
          autoComplete="tel"
          defaultValue={values?.phone}
          placeholder="(512) 555-0100"
          className="field"
          {...invalid("phone")}
        />
        {errorText("phone")}
      </div>

      <div>
        <label htmlFor={`${id}-goal`} className="mb-2 block text-sm font-semibold">
          Your main goal
        </label>
        <select
          id={`${id}-goal`}
          ref={goalRef}
          name="goal"
          required
          defaultValue={values?.goal ?? ""}
          className="field"
          {...invalid("goal")}
        >
          <option value="" disabled>
            Choose one
          </option>
          {TRIAL_GOALS.map((goal) => (
            <option key={goal}>{goal}</option>
          ))}
        </select>
        {errorText("goal")}
      </div>

      <fieldset
        className="sm:col-span-2"
        aria-describedby={errors.start ? `${id}-start-error` : undefined}
        data-invalid={errors.start ? "" : undefined}
      >
        <legend className="mb-2 text-sm font-semibold">When would you like to start?</legend>
        <div className="flex flex-wrap gap-2">
          {TRIAL_STARTS.map((start) => (
            <label
              key={start}
              className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm transition has-checked:border-volt has-checked:bg-volt has-checked:font-semibold has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-volt hover:border-cream/40"
            >
              <input
                type="radio"
                name="start"
                value={start}
                defaultChecked={values?.start === start}
                className="sr-only"
              />
              {start}
            </label>
          ))}
        </div>
        {errorText("start")}
      </fieldset>

      {/* Honeypot field, hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-stone">Takes 30 seconds. We never share your details.</p>
        <button type="submit" disabled={pending} className="btn btn-primary group min-w-48 px-7 py-3.5 text-base uppercase">
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Sending…
            </>
          ) : (
            <>
              Get my free week
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}

function Pass({
  pass,
  name,
  start,
  onReset,
}: {
  pass: string;
  name: string;
  start: string;
  onReset: () => void;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const when = start === "Not sure yet" ? "whenever you're ready" : start.toLowerCase();

  return (
    <div role="status" className="text-center">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-volt text-3xl text-ink">
        <CheckIcon strokeWidth={2.4} />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 font-display text-5xl uppercase outline-none">
        You&apos;re in, {name}!
      </h3>
      <p className="mx-auto mt-3 max-w-sm text-pretty text-stone">
        Show this pass at the front desk {when}. Your 7 days start on your first visit.
      </p>

      <div className="relative mx-auto mt-8 max-w-sm -skew-x-3 overflow-hidden rounded-2xl bg-volt p-6 text-left text-ink">
        <BoltIcon aria-hidden="true" className="absolute -top-4 -right-4 text-8xl opacity-15" strokeWidth={1.5} />
        <p className="text-xs font-bold tracking-[0.3em] uppercase">{gym.fullName}</p>
        <p className="mt-1 text-sm">Free week pass</p>
        <p className="mt-5 font-display text-4xl tracking-wider tabular-nums">{pass}</p>
      </div>

      <button type="button" onClick={onReset} className="btn btn-ghost mt-8">
        Sign up someone else
      </button>
    </div>
  );
}
