"use client";

import { useActionState, useId } from "react";
import { subscribeToNewsletter, type NewsletterState } from "@/app/actions";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";

const initialState: NewsletterState = { status: "idle" };

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState(subscribeToNewsletter, initialState);
  const id = useId();
  const error = state.status === "error" ? state.message : undefined;

  if (state.status === "success") {
    return (
      <p role="status" className="flex items-start gap-3 rounded-2xl border border-thyme/40 bg-thyme/10 px-5 py-4 text-cream">
        <CheckIcon className="mt-1 shrink-0 text-thyme" />
        <span>
          You&apos;re on the list. We&apos;ll write to{" "}
          <strong className="font-semibold">{state.email}</strong> when the next
          seasonal menu lands. (This is a demo, so no email is sent.)
        </span>
      </p>
    );
  }

  return (
    <form action={formAction} noValidate className="w-full">
      <label htmlFor={`${id}-email`} className="sr-only">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          defaultValue={state.status === "error" ? state.email : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="field sm:flex-1"
        />
        <button type="submit" disabled={pending} className="btn btn-primary group shrink-0">
          {pending ? "Signing up…" : "Sign up"}
          {!pending && (
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          )}
        </button>
      </div>
      {/* Honeypot field, hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-red-300">
          {error}
        </p>
      )}
    </form>
  );
}
