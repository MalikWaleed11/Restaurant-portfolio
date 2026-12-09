import { menu } from "@/data/menu";
import {
  addDays,
  DAY_NAMES,
  dayKeyFromISODate,
  formatTime,
  fromMinutes,
  toMinutes,
  zonedParts,
  type WeeklyHours,
} from "@/lib/hours";

/*
 * Ordering for pickup. Pure functions, shared by the order panel (to show
 * totals and pickup times) and the server action (to check the order again,
 * since anything sent from a browser can be changed).
 */

/** Cocktails and wine don't travel, so pickup is food only. */
export const PICKUP_CATEGORIES = ["starters", "mains", "desserts"];
export const MAX_PER_DISH = 10;
/** How long the kitchen needs, so the first pickup time is at least this far off. */
export const PREP_MINUTES = 25;
export const SLOT_MINUTES = 15;
/** The last pickup is this long before closing. */
export const LAST_PICKUP_BEFORE_CLOSE = 30;
/** A slot picked a few minutes ago is still fine, even if it's just gone. */
export const GRACE_MINUTES = 10;
export const NAME_MAX = 100;
export const NOTES_MAX = 300;

const PHONE_RE = /^[+()\d\s.-]{7,20}$/;

export type Dish = { id: string; name: string; price: number; category: string };

/** "Hand-Rolled Pappardelle" -> "hand-rolled-pappardelle" */
export const dishId = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const pickupMenu: readonly Dish[] = menu
  .filter((category) => PICKUP_CATEGORIES.includes(category.id))
  .flatMap((category) =>
    category.items.flatMap((item) =>
      typeof item.price === "number"
        ? [{ id: dishId(item.name), name: item.name, price: item.price, category: category.id }]
        : [],
    ),
  );

const dishes = new Map(pickupMenu.map((dish) => [dish.id, dish]));
export const findDish = (id: string) => dishes.get(id);

/** Dish id -> how many. */
export type Cart = Readonly<Record<string, number>>;
export type OrderLine = Dish & { qty: number; total: number };

/** The order's lines, in menu order. */
export function cartLines(cart: Cart): OrderLine[] {
  return pickupMenu.flatMap((dish) => {
    const qty = cart[dish.id] ?? 0;
    return qty > 0 ? [{ ...dish, qty, total: qty * dish.price }] : [];
  });
}

export const cartCount = (cart: Cart) => cartLines(cart).reduce((n, line) => n + line.qty, 0);
export const cartTotal = (cart: Cart) => cartLines(cart).reduce((sum, line) => sum + line.total, 0);

/** Adds or takes away dishes, keeping each between 0 and the maximum. */
export function changeQty(cart: Cart, id: string, delta: number): Cart {
  if (!findDish(id)) return cart;
  const qty = Math.min(MAX_PER_DISH, Math.max(0, (cart[id] ?? 0) + delta));
  const next = { ...cart };
  if (qty === 0) delete next[id];
  else next[id] = qty;
  return next;
}

/** Keeps only real dishes and sensible amounts (for a cart read from storage). */
export function cleanCart(value: unknown): Cart {
  if (!value || typeof value !== "object") return {};
  const cart: Record<string, number> = {};
  for (const [id, qty] of Object.entries(value)) {
    if (findDish(id) && typeof qty === "number" && Number.isInteger(qty) && qty > 0) {
      cart[id] = Math.min(qty, MAX_PER_DISH);
    }
  }
  return cart;
}

export const formatMoney = (amount: number) =>
  amount.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export type PickupDay = { date: string; label: string; times: string[] };

function dayLabel(date: string, today: string) {
  if (date === today) return "Today";
  if (date === addDays(today, 1)) return "Tomorrow";
  return DAY_NAMES[dayKeyFromISODate(date)];
}

/**
 * The pickup times on offer: the rest of today's, or if the kitchen is done
 * for the day, every slot on the next day it's open.
 */
export function pickupDay(now: Date, hours: WeeklyHours, timeZone: string): PickupDay | null {
  const { date: today, minutes } = zonedParts(now, timeZone);
  for (let offset = 0; offset < 8; offset++) {
    const date = addDays(today, offset);
    const earliest = offset === 0 ? minutes + PREP_MINUTES : 0;
    const times: string[] = [];
    for (const service of hours[dayKeyFromISODate(date)]) {
      // The first pickup is one slot after opening, once the fire is going.
      const last = toMinutes(service.close) - LAST_PICKUP_BEFORE_CLOSE;
      for (let t = toMinutes(service.open) + SLOT_MINUTES; t <= last; t += SLOT_MINUTES) {
        if (t >= earliest) times.push(fromMinutes(t));
      }
    }
    if (times.length > 0) return { date, label: dayLabel(date, today), times };
  }
  return null;
}

export type OrderInput = {
  /** Dish id -> quantity, as typed into the form. */
  items: Record<string, string>;
  name: string;
  phone: string;
  date: string;
  time: string;
  notes: string;
};

export type OrderField = "items" | "name" | "phone" | "time" | "notes";
export type OrderErrors = Partial<Record<OrderField, string>>;

export type PlacedOrder = {
  name: string;
  phone: string;
  notes: string;
  lines: OrderLine[];
  total: number;
  /** "Today at 6:15 PM" */
  ready: string;
};

export function readOrderForm(formData: FormData): OrderInput {
  const text = (key: string) => String(formData.get(key) ?? "").trim();
  const items: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("qty:")) items[key.slice(4)] = String(value).trim();
  }
  return {
    items,
    name: text("name").replace(/\s+/g, " "),
    phone: text("phone"),
    date: text("date"),
    time: text("time"),
    notes: text("notes"),
  };
}

type Options = { now: Date; hours: WeeklyHours; timeZone: string };

/** Checks an order the way the kitchen would before accepting it. */
export function validateOrder(
  input: OrderInput,
  { now, hours, timeZone }: Options,
): { ok: true; data: PlacedOrder } | { ok: false; errors: OrderErrors } {
  const errors: OrderErrors = {};

  const cart: Record<string, number> = {};
  for (const [id, raw] of Object.entries(input.items)) {
    const qty = Number(raw);
    if (!findDish(id)) errors.items = "Something in your order is no longer on the menu. Please remove it.";
    else if (!Number.isInteger(qty) || qty < 0 || qty > MAX_PER_DISH) {
      errors.items = `You can order up to ${MAX_PER_DISH} of each dish.`;
    } else if (qty > 0) cart[id] = qty;
  }
  const lines = cartLines(cart);
  if (!errors.items && lines.length === 0) errors.items = "Your order is empty. Add a dish from the menu.";

  if (input.name === "") errors.name = "Please tell us your name.";
  else if (input.name.length > NAME_MAX) errors.name = "That name is too long.";

  if (input.phone === "") errors.phone = "We need a number to call if there's a problem with your order.";
  else if (!PHONE_RE.test(input.phone)) errors.phone = "That doesn't look like a phone number.";

  // The time must be one we're offering now, or were a few minutes ago.
  const offers = [new Date(now.getTime() - GRACE_MINUTES * 60_000), now].map((at) =>
    pickupDay(at, hours, timeZone),
  );
  const offered = offers.some((day) => day?.date === input.date && day.times.includes(input.time));
  if (input.time === "") errors.time = "Please choose a pickup time.";
  else if (!offered) errors.time = "That pickup time has passed. Please choose another.";

  if (input.notes.length > NOTES_MAX) errors.notes = `Please keep notes under ${NOTES_MAX} characters.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const { date: today } = zonedParts(now, timeZone);
  return {
    ok: true,
    data: {
      name: input.name,
      phone: input.phone,
      notes: input.notes,
      lines,
      total: lines.reduce((sum, line) => sum + line.total, 0),
      ready: `${dayLabel(input.date, today)} at ${formatTime(input.time)}`,
    },
  };
}
