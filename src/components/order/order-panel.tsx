"use client";

import {
  useActionState,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { placeOrder, type OrderState } from "@/app/actions";
import {
  ArrowRightIcon,
  BagIcon,
  CheckIcon,
  CloseIcon,
} from "@/components/icons";
import { DishControl } from "@/components/order/dish-control";
import { order, useOrder } from "@/components/order/store";
import { site } from "@/data/site";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { formatTime } from "@/lib/hours";
import {
  cartLines,
  formatMoney,
  NOTES_MAX,
  type OrderField,
  type PickupDay,
} from "@/lib/order";
import { lockScroll, scrollToElement, unlockScroll } from "@/lib/smooth-scroll";

const idle: OrderState = { status: "idle" };

/**
 * The pickup order, in a native <dialog> that slides in from the side: the
 * browser traps focus inside it and closes it on Escape.
 */
export function OrderPanel() {
  const { open, pickup } = useOrder();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // A new form after each order that went through.
  const [round, setRound] = useState(0);
  const placed = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      lockScroll();
      if (window.matchMedia(MOTION_OK).matches) {
        gsap.fromTo(
          dialog,
          { x: 60, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, ease: "power3.out" },
        );
      }
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const onPlaced = useCallback(() => {
    placed.current = true;
  }, []);

  const onClose = () => {
    unlockScroll();
    order.hide();
    if (placed.current) {
      placed.current = false;
      setRound((r) => r + 1);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="order-title"
      onClose={onClose}
      onClick={(e) =>
        e.target === e.currentTarget && dialogRef.current?.close()
      }
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-[30rem] overscroll-contain border-line bg-ink p-0 text-cream backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:border-l"
    >
      {pickup && (
        <Panel
          key={round}
          pickup={pickup}
          close={() => dialogRef.current?.close()}
          onPlaced={onPlaced}
        />
      )}
    </dialog>
  );
}

function Panel({
  pickup,
  close,
  onPlaced,
}: {
  pickup: PickupDay;
  close: () => void;
  onPlaced: () => void;
}) {
  const [state, formAction, pending] = useActionState(placeOrder, idle);
  const { cart } = useOrder();
  const lines = cartLines(cart);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const timeRef = useRef<HTMLSelectElement>(null);
  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" ? state.values : undefined;

  // The order went through: empty the bag (the confirmation keeps its own
  // copy). Once per order, as emptying the bag renders this again.
  const handled = useRef<OrderState>(idle);
  useEffect(() => {
    if (state.status !== "success" || handled.current === state) return;
    handled.current = state;
    order.clear();
    onPlaced();
  }, [state, onPlaced]);

  // React resets the form after each submit, which clears a select. Put
  // the chosen time back, as long as it's still on offer.
  const keptTime = values?.date === pickup.date && pickup.times.includes(values.time) ? values.time : "";
  useEffect(() => {
    if (timeRef.current) timeRef.current.value = keptTime;
  }, [state, keptTime]);

  useEffect(() => {
    if (state.status !== "error") return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus();
  }, [state]);

  const header = (
    <div className="flex items-center justify-between border-b border-line px-6 py-5">
      <h2
        id="order-title"
        className="flex items-center gap-3 font-display text-2xl"
      >
        <BagIcon className="text-ember" />
        Pickup order
      </h2>
      <button
        type="button"
        onClick={close}
        aria-label="Close your order"
        className="lightbox-btn size-10"
      >
        <CloseIcon />
      </button>
    </div>
  );

  if (state.status === "success") {
    return (
      <div className="flex h-full flex-col">
        {header}
        <Placed state={state} close={close} />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex h-full flex-col">
        {header}
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-ember/15 text-3xl text-ember">
            <BagIcon />
          </span>
          <p className="mt-6 font-display text-2xl">Your order is empty.</p>
          <p className="mt-2 text-stone">
            Tap + on any dish in the menu to add it.
          </p>
          <button
            type="button"
            onClick={() => {
              close();
              const menu = document.getElementById("menu");
              if (menu) scrollToElement(menu);
            }}
            className="btn btn-primary mt-8"
          >
            Browse the menu
          </button>
        </div>
      </div>
    );
  }

  const field = (name: OrderField) => ({
    id: `${id}-${name}`,
    name,
    className: "field",
    ...(errors[name] && {
      "aria-invalid": true as const,
      "aria-describedby": `${id}-${name}-error`,
    }),
  });

  return (
    <form
      ref={formRef}
      action={formAction}
      noValidate
      className="flex h-full flex-col"
    >
      {header}

      <div
        data-lenis-prevent
        className="flex-1 overflow-y-auto overscroll-contain px-6 py-6"
      >
        {state.status === "error" && (
          <p
            role="alert"
            className="mb-6 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200"
          >
            {errors.items ?? state.message}
          </p>
        )}

        <ul className="divide-y divide-line" aria-label="In your order">
          {lines.map((line) => (
            <li key={line.id} className="flex items-center gap-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg leading-tight">
                  {line.name}
                </p>
                <p className="mt-0.5 text-sm text-stone tabular-nums">
                  {formatMoney(line.price)} each
                </p>
              </div>
              <DishControl name={line.name} spark={false} />
              <p className="w-14 text-right font-display text-lg text-ember tabular-nums">
                {formatMoney(line.total)}
              </p>
              <input type="hidden" name={`qty:${line.id}`} value={line.qty} />
            </li>
          ))}
        </ul>

        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-5">
          <p className="font-display text-xl">Total</p>
          <p className="font-display text-3xl text-ember tabular-nums">
            {formatMoney(total)}
          </p>
        </div>
        <p className="mt-1 text-sm text-stone">
          Pay when you collect. Oregon has no sales tax.
        </p>

        <div className="mt-8 grid gap-5">
          <Field
            label="Pickup time"
            htmlFor={`${id}-time`}
            error={errors.time}
            errorId={`${id}-time-error`}
          >
            <input type="hidden" name="date" value={pickup.date} />
            <select {...field("time")} ref={timeRef} defaultValue={keptTime}>
              <option value="" disabled>
                Choose a time
              </option>
              <optgroup label={pickup.label}>
                {pickup.times.map((time) => (
                  <option key={time} value={time}>
                    {pickup.label} at {formatTime(time)}
                  </option>
                ))}
              </optgroup>
            </select>
            {pickup.label !== "Today" && !errors.time && (
              <p className="mt-2 text-sm text-stone">
                The kitchen&apos;s done for today, so this order is for{" "}
                {pickup.label.toLowerCase()}.
              </p>
            )}
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Your name"
              htmlFor={`${id}-name`}
              error={errors.name}
              errorId={`${id}-name-error`}
            >
              <input
                {...field("name")}
                type="text"
                autoComplete="name"
                required
                defaultValue={values?.name}
              />
            </Field>
            <Field
              label="Phone"
              htmlFor={`${id}-phone`}
              error={errors.phone}
              errorId={`${id}-phone-error`}
            >
              <input
                {...field("phone")}
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                defaultValue={values?.phone}
              />
            </Field>
          </div>

          <Field
            label="Allergies or requests (optional)"
            htmlFor={`${id}-notes`}
            error={errors.notes}
            errorId={`${id}-notes-error`}
          >
            <textarea
              {...field("notes")}
              rows={2}
              maxLength={NOTES_MAX}
              defaultValue={values?.notes}
              className="field resize-none"
            />
          </Field>
        </div>

        {/* Honeypot field, hidden from people and assistive tech. */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Company
            <input
              type="text"
              name="company"
              tabIndex={-1}
              autoComplete="off"
            />
          </label>
        </div>
      </div>

      <div className="border-t border-line px-6 py-5">
        <button
          type="submit"
          disabled={pending}
          className="btn btn-primary group w-full py-4 text-base"
        >
          {pending ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" />
              Placing order…
            </>
          ) : (
            <>
              Place order · {formatMoney(total)}
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </>
          )}
        </button>
        <p className="mt-3 text-center text-xs text-stone">
          A demo: no order is sent and nothing is charged.
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  error,
  errorId,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  errorId: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}

function Placed({
  state,
  close,
}: {
  state: Extract<OrderState, { status: "success" }>;
  close: () => void;
}) {
  const { order: placed, reference } = state;
  const ref = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // The tick pops in, then the details follow.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-tick]", {
            scale: 0,
            rotate: -90,
            duration: 0.7,
            ease: "back.out(2.2)",
          })
          .from(
            "[data-placed-line]",
            { opacity: 0, y: 16, duration: 0.6, stagger: 0.08 },
            "-=0.25",
          );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  const firstName = placed.name.split(" ")[0];
  return (
    <div
      ref={ref}
      role="status"
      data-lenis-prevent
      className="flex-1 overflow-y-auto px-6 py-10 text-center"
    >
      <span
        data-tick
        className="mx-auto grid size-16 place-items-center rounded-full bg-thyme/15 text-3xl text-thyme"
      >
        <CheckIcon />
      </span>
      <h3
        ref={headingRef}
        tabIndex={-1}
        data-placed-line
        className="mt-6 font-display text-3xl outline-none"
      >
        Order placed, {firstName}!
      </h3>
      <p
        data-placed-line
        className="mx-auto mt-3 max-w-sm text-pretty text-stone"
      >
        It&apos;ll be ready{" "}
        <strong className="font-semibold text-cream">
          {placed.ready.replace(/^(Today|Tomorrow)/, (day) =>
            day.toLowerCase(),
          )}
        </strong>
        . Pay when you collect it at {site.address.street}.
      </p>

      <div
        data-placed-line
        className="mt-8 rounded-2xl border border-line bg-coal p-5 text-left"
      >
        <ul className="space-y-2">
          {placed.lines.map((line) => (
            <li key={line.id} className="flex justify-between gap-4 text-sm">
              <span>
                <span className="text-stone tabular-nums">{line.qty} ×</span>{" "}
                {line.name}
              </span>
              <span className="tabular-nums">{formatMoney(line.total)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex justify-between border-t border-line pt-4 font-semibold">
          <span>Total</span>
          <span className="text-ember tabular-nums">
            {formatMoney(placed.total)}
          </span>
        </div>
        <p className="mt-4 text-sm text-stone">
          Reference <span className="font-mono text-cream">{reference}</span>
        </p>
      </div>

      <p data-placed-line className="mt-6 text-xs text-stone">
        A demo: no order was sent and nothing was charged.
      </p>
      <button
        type="button"
        onClick={close}
        data-placed-line
        className="btn btn-primary mt-6"
      >
        Done
      </button>
    </div>
  );
}
