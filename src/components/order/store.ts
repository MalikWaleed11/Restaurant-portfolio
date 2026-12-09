"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/data/site";
import { changeQty, cleanCart, pickupDay, type Cart, type PickupDay } from "@/lib/order";

/*
 * The pickup order, shared by the menu's add buttons, the order bar and the
 * order panel. It's kept in the browser, so a refresh doesn't lose it.
 */

const KEY = "cinder-sorrel:order";
const EMPTY: Cart = {};

type OrderStore = {
  cart: Cart;
  open: boolean;
  /** Pickup times, worked out each time the panel opens (null until then). */
  pickup: PickupDay | null;
};
const serverState: OrderStore = { cart: EMPTY, open: false, pickup: null };

let state: OrderStore | null = null;
const listeners = new Set<() => void>();

function read(): OrderStore {
  if (state) return state;
  let cart = EMPTY;
  try {
    cart = cleanCart(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
  } catch {
    // Storage blocked or broken: start with an empty order.
  }
  state = { cart, open: false, pickup: null };
  return state;
}

function update(next: Partial<OrderStore>) {
  state = { ...read(), ...next };
  if (next.cart) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next.cart));
    } catch {
      // Private mode can refuse storage; the order still works for this visit.
    }
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const order = {
  add: (id: string) => update({ cart: changeQty(read().cart, id, 1) }),
  remove: (id: string) => update({ cart: changeQty(read().cart, id, -1) }),
  clear: () => update({ cart: EMPTY }),
  show: () => update({ open: true, pickup: pickupDay(new Date(), site.hours, site.timeZone) }),
  hide: () => update({ open: false }),
};

export function useOrder(): OrderStore {
  return useSyncExternalStore(subscribe, read, () => serverState);
}
