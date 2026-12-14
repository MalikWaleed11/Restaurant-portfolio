"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { submitReview, type ReviewState } from "@/app/review-actions";
import { ArrowRightIcon, CheckIcon, StarIcon } from "@/components/icons";
import { suggestEmail } from "@/lib/email-suggest";
import { NAME_MAX, RATINGS, ratingWords, REVIEW_MAX, ROLE_MAX } from "@/lib/reviews";

const initialState: ReviewState = { status: "idle" };

/**
 * "Worked with me? Leave a review." A button that opens the review form.
 * Reviews go to my inbox first and only appear once I've published them.
 */
export function ReviewForm({ first }: { first: boolean }) {
  const [open, setOpen] = useState(false);
  // Changing the key remounts the form: a clean slate for another review.
  const [formKey, setFormKey] = useState(0);
  const panelId = useId();

  return (
    <div className="mt-16">
      <div className="reveal flex flex-col items-center gap-6 rounded-[2rem] border border-line bg-coal p-8 text-center sm:flex-row sm:justify-between sm:p-10 sm:text-left">
        <div>
          <h3 className="font-display text-3xl">Worked with me?</h3>
          <p className="mt-2 max-w-md text-pretty text-stone">
            {first
              ? "Be the first to leave a review. It helps other business owners decide."
              : "Tell other business owners how it went. It only takes a minute."}
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className={`btn group shrink-0 px-7 py-3.5 text-base ${open ? "btn-ghost" : "btn-primary"}`}
        >
          {open ? "Close" : "Leave a review"}
          {!open && <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />}
        </button>
      </div>

      <div id={panelId} hidden={!open} className="mt-4 rounded-[2rem] border border-line bg-coal/90 p-6 sm:p-10">
        {open && <Form key={formKey} onReset={() => setFormKey((k) => k + 1)} />}
      </div>
    </div>
  );
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(submitReview, initialState);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const values = state.status === "error" ? state.values : undefined;
  const errors = state.status === "error" ? state.errors : {};

  const [rating, setRating] = useState(() => Number(values?.rating) || 0);
  const [hovered, setHovered] = useState(0);
  const shown = hovered || rating;

  // "Did you mean jamie@gmail.com?" for an email typed as "jamie@gmial.com".
  const emailRef = useRef<HTMLInputElement>(null);
  const [typedEmail, setTypedEmail] = useState<string | null>(null);
  const [checkedState, setCheckedState] = useState(state);
  if (checkedState !== state) {
    setCheckedState(state);
    setTypedEmail(null);
  }
  const suggestion = suggestEmail(typedEmail ?? values?.email ?? "");
  const acceptSuggestion = () => {
    const input = emailRef.current;
    if (!input || !suggestion) return;
    input.value = suggestion;
    setTypedEmail(suggestion);
    input.focus();
  };

  // Opening the form puts the cursor on the first star; after a failed
  // attempt, on the first field that needs fixing.
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    let target = form.querySelector<HTMLElement>(state.status === "error" ? "[aria-invalid]" : "fieldset");
    // The star rating is a group: focus its chosen star, or the first one.
    if (target instanceof HTMLFieldSetElement) {
      target = target.querySelector("input:checked") ?? target.querySelector("input");
    }
    target?.focus();
  }, [state]);

  if (state.status === "success") {
    return <Sent name={state.name} onReset={onReset} />;
  }

  const field = (name: keyof typeof errors) => ({
    id: `${id}-${name}`,
    name,
    className: "field",
    ...(errors[name] && {
      "aria-invalid": true as const,
      "aria-describedby": `${id}-${name}-error`,
    }),
  });

  const errorText = (name: keyof typeof errors) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className="mt-2 text-sm text-red-300">
        {errors[name]}
      </p>
    );

  return (
    <form ref={formRef} action={formAction} noValidate className="grid gap-5 sm:grid-cols-2">
      {state.status === "error" && (
        <p
          role="alert"
          className="rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200 sm:col-span-2"
        >
          {state.message}
        </p>
      )}

      <fieldset
        className="sm:col-span-2"
        {...(errors.rating && { "aria-invalid": true, "aria-describedby": `${id}-rating-error` })}
      >
        <legend className="mb-2 text-sm font-medium">Your rating</legend>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex" onMouseLeave={() => setHovered(0)}>
            {RATINGS.map((n) => (
              <label key={n} className="cursor-pointer p-1" onMouseEnter={() => setHovered(n)}>
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  checked={rating === n}
                  onChange={() => setRating(n)}
                  className="peer sr-only"
                />
                <StarIcon
                  filled={n <= shown}
                  className={`text-4xl transition duration-200 peer-focus-visible:rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ember ${
                    n <= shown ? "scale-110 text-ember" : "text-stone/60 hover:text-stone"
                  }`}
                />
                <span className="sr-only">
                  {n} {n === 1 ? "star" : "stars"}, {ratingWords[n].toLowerCase()}
                </span>
              </label>
            ))}
          </div>
          <span aria-hidden="true" className="font-display text-lg text-cream">
            {shown ? ratingWords[shown] : ""}
          </span>
        </div>
        {errorText("rating")}
      </fieldset>

      <div>
        <label htmlFor={`${id}-name`} className="mb-2 block text-sm font-medium">
          Your name
        </label>
        <input
          {...field("name")}
          type="text"
          autoComplete="name"
          maxLength={NAME_MAX}
          required
          defaultValue={values?.name}
          placeholder="Jamie Rivera"
        />
        {errorText("name")}
      </div>

      <div>
        <label htmlFor={`${id}-role`} className="mb-2 flex items-baseline justify-between text-sm font-medium">
          Business or role
          <span className="text-xs font-normal text-stone">Optional</span>
        </label>
        <input
          {...field("role")}
          type="text"
          autoComplete="organization"
          maxLength={ROLE_MAX}
          defaultValue={values?.role}
          placeholder="Owner, Bloom Bakery"
        />
        {errorText("role")}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-email`} className="mb-2 block text-sm font-medium">
          Your email
        </label>
        <input
          {...field("email")}
          aria-describedby={errors.email ? `${id}-email-error` : `${id}-email-hint`}
          ref={emailRef}
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          required
          defaultValue={values?.email}
          placeholder="you@example.com"
          onChange={() => setTypedEmail("")}
          onBlur={(e) => setTypedEmail(e.target.value)}
        />
        {errors.email ? (
          errorText("email")
        ) : (
          <p id={`${id}-email-hint`} className="mt-2 text-sm text-stone">
            Never shown on the site. Only I see it.
          </p>
        )}
        <p aria-live="polite" className="text-sm text-stone">
          {suggestion && (
            <span className="mt-2 block">
              Did you mean{" "}
              <button
                type="button"
                onClick={acceptSuggestion}
                className="font-medium break-all text-cream underline decoration-ember underline-offset-4 hover:text-ember"
              >
                {suggestion}
              </button>
              ?
            </span>
          )}
        </p>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-review`} className="mb-2 block text-sm font-medium">
          Your review
        </label>
        <textarea
          {...field("review")}
          rows={5}
          maxLength={REVIEW_MAX}
          required
          defaultValue={values?.review}
          placeholder="What did I build for you, and how did it go?"
          className="field resize-y"
        />
        {errorText("review")}
      </div>

      {/* Honeypot field, hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col-reverse gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-sm text-sm text-pretty text-stone">
          Your name, business and review appear on this site once I&apos;ve read them.
        </p>
        <button type="submit" disabled={pending} className="btn btn-primary group min-w-44 px-7 py-3.5 text-base">
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Sending…
            </>
          ) : (
            <>
              Send review
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-stone sm:col-span-2">
        I only use your details for your review.{" "}
        <Link href="/privacy" className="text-cream underline decoration-ember underline-offset-4 hover:text-ember">
          Privacy policy
        </Link>
      </p>
    </form>
  );
}

function Sent({ name, onReset }: { name: string; onReset: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div role="status" className="flex flex-col items-center py-6 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-ember/15 text-3xl text-ember">
        <CheckIcon />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 font-display text-3xl outline-none">
        Thank you, {name}!
      </h3>
      <p className="mt-3 max-w-md text-pretty text-stone">
        Your review is with me. It&apos;ll appear here once I&apos;ve read it.
      </p>
      <button type="button" onClick={onReset} className="btn btn-ghost mt-8">
        Write another review
      </button>
    </div>
  );
}
