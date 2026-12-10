"use client";

import { useRef } from "react";
import { BagIcon } from "@/components/icons";
import { order, useOrder } from "@/components/order/store";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { cartCount, cartTotal, formatMoney } from "@/lib/order";

/** Floats in once there's something in the order, and opens the order panel. */
export function OrderBar() {
  const { cart } = useOrder();
  const count = cartCount(cart);
  const ref = useRef<HTMLButtonElement>(null);
  const shown = count > 0;

  useGSAP(
    () => {
      if (!shown || !ref.current || !window.matchMedia(MOTION_OK).matches)
        return;
      gsap.from(ref.current, {
        y: 110,
        opacity: 0,
        duration: 0.55,
        ease: "power3.out",
      });
    },
    { dependencies: [shown] },
  );

  if (!shown) return null;
  const items = `${count} ${count === 1 ? "item" : "items"}`;
  return (
    <button
      ref={ref}
      id="order-bar"
      type="button"
      onClick={order.show}
      aria-haspopup="dialog"
      aria-label={`View your order: ${items}, ${formatMoney(cartTotal(cart))}`}
      className="fixed right-4 bottom-16 z-40 flex items-center gap-3 rounded-full bg-ember py-1.5 pr-5 pl-1.5 text-sm font-semibold text-ink shadow-xl shadow-black/50 transition-colors hover:bg-cream sm:right-6 sm:bottom-6"
    >
      <span
        id="order-bag"
        className="relative grid size-9 place-items-center rounded-full bg-ink/15 text-lg"
      >
        <BagIcon />
        <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[0.7rem] text-ember tabular-nums">
          {count}
        </span>
      </span>
      <span className="max-[359px]:hidden">View order</span>
      <span className="tabular-nums">{formatMoney(cartTotal(cart))}</span>
    </button>
  );
}
