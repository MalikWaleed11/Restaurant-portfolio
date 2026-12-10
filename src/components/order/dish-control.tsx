"use client";

import { useRef, type MouseEvent } from "react";
import { MinusIcon, PlusIcon } from "@/components/icons";
import { flyToBag } from "@/components/order/fly";
import { order, useOrder } from "@/components/order/store";
import { dishId, findDish, MAX_PER_DISH } from "@/lib/order";

/**
 * The "+" on a dish. Once it's in the order, it grows into a stepper. The
 * "+" stays the same button throughout, so keyboard focus never jumps.
 */
export function DishControl({
  name,
  spark = true,
}: {
  name: string;
  spark?: boolean;
}) {
  const id = dishId(name);
  const { cart } = useOrder();
  const addRef = useRef<HTMLButtonElement>(null);
  if (!findDish(id)) return null;
  const qty = cart[id] ?? 0;

  const add = (e: MouseEvent<HTMLButtonElement>) => {
    order.add(id);
    if (spark) flyToBag(e.currentTarget.getBoundingClientRect());
  };
  const remove = () => {
    // The minus disappears at zero, so focus moves to the plus.
    if (qty === 1) addRef.current?.focus();
    order.remove(id);
  };

  return (
    <div
      role="group"
      aria-label={`${name}, ${qty} in your order`}
      className={`flex shrink-0 items-center rounded-full transition-colors ${qty > 0 ? "bg-ember text-ink" : ""}`}
    >
      {qty > 0 && (
        <>
          <button
            type="button"
            onClick={remove}
            aria-label={qty === 1 ? `Remove ${name}` : `One less ${name}`}
            className="grid size-9 place-items-center rounded-full transition hover:bg-ink/15"
          >
            <MinusIcon />
          </button>
          <span
            aria-hidden="true"
            className="min-w-5 text-center text-sm font-semibold tabular-nums"
          >
            {qty}
          </span>
        </>
      )}
      <button
        ref={addRef}
        type="button"
        onClick={add}
        disabled={qty >= MAX_PER_DISH}
        aria-label={
          qty === 0 ? `Add ${name} to your pickup order` : `One more ${name}`
        }
        className={`grid size-9 place-items-center rounded-full transition disabled:opacity-40 ${
          qty > 0
            ? "hover:bg-ink/15"
            : "border border-ember/50 text-ember hover:bg-ember hover:text-ink"
        }`}
      >
        <PlusIcon />
      </button>
    </div>
  );
}
