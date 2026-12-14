"use client";

import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState } from "react";
import { sendContactMessage, type ContactState } from "@/app/actions";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { hireHref, me, PACKAGE_EVENT } from "@/data/portfolio";
import { MESSAGE_MAX, NAME_MAX } from "@/lib/contact";
import { suggestEmail } from "@/lib/email-suggest";

const initialState: ContactState = { status: "idle" };

/**
 * The "Hire me" form. It sends the message straight to my inbox, so it works
 * anywhere, including in-app browsers (TikTok, Instagram) where a mailto:
 * link often goes nowhere.
 */
export function ContactForm() {
  // Changing the key remounts the form: a clean slate for another message.
  const [formKey, setFormKey] = useState(0);
  return <Form key={formKey} onReset={() => setFormKey((k) => k + 1)} />;
}

function Form({ onReset }: { onReset: () => void }) {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialState);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const values = state.status === "error" ? state.values : undefined;
  const errors = state.status === "error" ? state.errors : {};

  // "Did you mean jamie@gmail.com?" for an email typed as "jamie@gmial.com".
  // It checks the address when the visitor leaves the field, and the one the
  // server sent back after a failed attempt.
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

  // A package's "Ask about" button starts the message for them, unless
  // they've already written their own.
  const messageRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const prefill = (event: Event) => {
      const box = messageRef.current;
      const text = (event as CustomEvent<string>).detail;
      if (!box || (box.value.trim() !== "" && box.value !== box.dataset.prefill)) return;
      box.value = text;
      box.dataset.prefill = text;
    };
    window.addEventListener(PACKAGE_EVENT, prefill);
    return () => window.removeEventListener(PACKAGE_EVENT, prefill);
  }, []);

  // After a failed attempt, put the cursor in the first field that needs fixing.
  useEffect(() => {
    if (state.status !== "error") return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  if (state.status === "success") {
    return <Sent name={state.name} email={state.email} onReset={onReset} />;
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

      <div className="sm:col-span-2">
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
        <label htmlFor={`${id}-email`} className="mb-2 block text-sm font-medium">
          Your email
        </label>
        <input
          {...field("email")}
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
        {errorText("email")}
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

      <div>
        <label htmlFor={`${id}-phone`} className="mb-2 flex items-baseline justify-between text-sm font-medium">
          Your phone
          <span className="text-xs font-normal text-stone">Optional</span>
        </label>
        <input
          {...field("phone")}
          aria-describedby={errors.phone ? `${id}-phone-error` : `${id}-phone-hint`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          maxLength={30}
          defaultValue={values?.phone}
          placeholder="+1 555 123 4567"
        />
        {errors.phone ? (
          errorText("phone")
        ) : (
          <p id={`${id}-phone-hint`} className="mt-2 text-sm text-stone">
            In case my email reply doesn&apos;t reach you.
          </p>
        )}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}-message`} className="mb-2 block text-sm font-medium">
          About your project
        </label>
        <textarea
          {...field("message")}
          ref={messageRef}
          rows={5}
          maxLength={MESSAGE_MAX}
          required
          defaultValue={values?.message}
          placeholder="What does your business do, and what should the website help with?"
          className="field resize-y"
        />
        {errorText("message")}
      </div>

      {/* Honeypot field, hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col-reverse gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-stone">
          Prefer email?{" "}
          <a href={hireHref} className="text-cream underline decoration-ember underline-offset-4 hover:text-ember">
            {me.email}
          </a>
        </p>
        <button type="submit" disabled={pending} className="btn btn-primary group min-w-44 px-7 py-3.5 text-base">
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Sending…
            </>
          ) : (
            <>
              Send message
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
      </div>

      <p className="text-xs text-stone sm:col-span-2">
        I only use your details to reply to you.{" "}
        <Link href="/privacy" className="text-cream underline decoration-ember underline-offset-4 hover:text-ember">
          Privacy policy
        </Link>
      </p>
    </form>
  );
}

function Sent({ name, email, onReset }: { name: string; email: string; onReset: () => void }) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Move focus to the confirmation so keyboard and screen reader users land on it.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div role="status" className="flex flex-col items-center py-6 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-thyme/15 text-3xl text-thyme">
        <CheckIcon />
      </span>
      <h3 ref={headingRef} tabIndex={-1} className="mt-6 font-display text-3xl outline-none">
        Thanks, {name}!
      </h3>
      <p className="mt-3 max-w-md text-pretty text-stone">
        Your message is on its way. I&apos;ll reply to{" "}
        <strong className="font-semibold text-cream">{email}</strong> soon.
      </p>
      <button type="button" onClick={onReset} className="btn btn-ghost mt-8">
        Send another message
      </button>
    </div>
  );
}
