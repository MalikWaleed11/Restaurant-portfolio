import { describe, expect, it } from "vitest";
import { site } from "@/data/site";
import {
  cartCount,
  cartLines,
  cartTotal,
  changeQty,
  cleanCart,
  dishId,
  MAX_PER_DISH,
  pickupDay,
  pickupMenu,
  readOrderForm,
  validateOrder,
  type OrderInput,
} from "@/lib/order";

const at = (iso: string) => new Date(iso);
// "Now" is Tuesday 8 Dec 2026, 4:15pm in Portland. Dinner is 5–10pm.
const now = at("2026-12-08T16:15:00-08:00");
const options = { now, hours: site.hours, timeZone: site.timeZone };

const salmon = dishId("Cedar-Planked Salmon");
const sundae = dishId("Burnt Caramel Sundae");

describe("the pickup menu", () => {
  it("has food with a price, and no drinks", () => {
    expect(pickupMenu.length).toBeGreaterThan(10);
    expect(pickupMenu.every((d) => d.category !== "drinks")).toBe(true);
    expect(pickupMenu.find((d) => d.id === salmon)?.price).toBe(34);
  });
});

describe("the cart", () => {
  it("adds and takes away, within limits", () => {
    let cart = changeQty({}, salmon, 1);
    cart = changeQty(cart, salmon, 1);
    cart = changeQty(cart, sundae, 1);
    expect(cartCount(cart)).toBe(3);
    expect(cartTotal(cart)).toBe(34 * 2 + 12);
    expect(changeQty(cart, salmon, -5)[salmon]).toBeUndefined();
    expect(changeQty(cart, salmon, 50)[salmon]).toBe(MAX_PER_DISH);
    expect(changeQty(cart, "not-a-dish", 1)).toBe(cart);
  });

  it("lists lines in menu order", () => {
    const cart = { [sundae]: 1, [salmon]: 2 };
    expect(cartLines(cart).map((l) => [l.name, l.qty, l.total])).toEqual([
      ["Cedar-Planked Salmon", 2, 68],
      ["Burnt Caramel Sundae", 1, 12],
    ]);
  });

  it("cleans a cart read back from storage", () => {
    expect(cleanCart({ [salmon]: 2, bogus: 1, [sundae]: "3", x: -1 })).toEqual({ [salmon]: 2 });
    expect(cleanCart({ [salmon]: 99 })).toEqual({ [salmon]: MAX_PER_DISH });
    expect(cleanCart("nope")).toEqual({});
  });
});

describe("pickupDay", () => {
  it("offers the rest of today, leaving time to cook", () => {
    const day = pickupDay(now, site.hours, site.timeZone)!;
    expect(day.label).toBe("Today");
    expect(day.date).toBe("2026-12-08");
    expect(day.times[0]).toBe("17:15");
    expect(day.times.at(-1)).toBe("21:30");
  });

  it("starts 25 minutes from now once the kitchen is open", () => {
    const day = pickupDay(at("2026-12-08T18:52:00-08:00"), site.hours, site.timeZone)!;
    expect(day.times[0]).toBe("19:30");
  });

  it("moves to tomorrow when today is done", () => {
    const day = pickupDay(at("2026-12-08T21:20:00-08:00"), site.hours, site.timeZone)!;
    expect(day).toMatchObject({ label: "Tomorrow", date: "2026-12-09" });
    expect(day.times[0]).toBe("17:15");
  });

  it("skips the day the restaurant is closed", () => {
    // Sunday night: Monday is closed, so the next pickup is Tuesday.
    const day = pickupDay(at("2026-12-13T21:00:00-08:00"), site.hours, site.timeZone)!;
    expect(day).toMatchObject({ label: "Tuesday", date: "2026-12-15" });
  });

  it("includes both of Sunday's services", () => {
    const day = pickupDay(at("2026-12-13T08:00:00-08:00"), site.hours, site.timeZone)!;
    expect(day.times).toContain("11:15");
    expect(day.times).toContain("14:30");
    expect(day.times).not.toContain("15:00");
    expect(day.times).toContain("17:15");
  });
});

describe("validateOrder", () => {
  const valid: OrderInput = {
    items: { [salmon]: "2", [sundae]: "1" },
    name: "Sam Lee",
    phone: "(503) 555-0199",
    date: "2026-12-08",
    time: "18:00",
    notes: "",
  };
  const errorsFor = (overrides: Partial<OrderInput>, opts = options) => {
    const result = validateOrder({ ...valid, ...overrides }, opts);
    return result.ok ? {} : result.errors;
  };

  it("accepts a good order and totals it", () => {
    const result = validateOrder(valid, options);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.total).toBe(80);
    expect(result.data.ready).toBe("Today at 6 PM");
    expect(result.data.lines).toHaveLength(2);
  });

  it("needs at least one dish", () => {
    expect(errorsFor({ items: {} }).items).toMatch(/empty/);
    expect(errorsFor({ items: { [salmon]: "0" } }).items).toMatch(/empty/);
  });

  it("rejects dishes that don't exist and silly amounts", () => {
    expect(errorsFor({ items: { "free-lobster": "1" } }).items).toMatch(/no longer on the menu/);
    expect(errorsFor({ items: { [salmon]: "11" } }).items).toMatch(/up to 10/);
    expect(errorsFor({ items: { [salmon]: "1.5" } }).items).toMatch(/up to 10/);
  });

  it("needs a name and a phone number", () => {
    const errors = errorsFor({ name: "", phone: "" });
    expect(errors.name).toBeDefined();
    expect(errors.phone).toMatch(/number to call/);
    expect(errorsFor({ phone: "call me" }).phone).toMatch(/doesn't look like/);
  });

  it("only takes pickup times that are on offer", () => {
    expect(errorsFor({ time: "" }).time).toMatch(/choose a pickup time/);
    expect(errorsFor({ time: "16:30" }).time).toMatch(/passed/);
    expect(errorsFor({ time: "22:00" }).time).toMatch(/passed/);
    expect(errorsFor({ date: "2026-12-09" }).time).toMatch(/passed/);
  });

  it("allows a time that was on offer a few minutes ago", () => {
    // 17:15 was the first slot at 4:45pm; at 4:52 it's within the grace period.
    const later = { ...options, now: at("2026-12-08T16:52:00-08:00") };
    expect(errorsFor({ time: "17:15" }, later).time).toBeUndefined();
    const tooLate = { ...options, now: at("2026-12-08T17:05:00-08:00") };
    expect(errorsFor({ time: "17:15" }, tooLate).time).toBeDefined();
  });

  it("keeps notes short", () => {
    expect(errorsFor({ notes: "x".repeat(301) }).notes).toBeDefined();
  });
});

describe("readOrderForm", () => {
  it("collects the dishes from the form", () => {
    const form = new FormData();
    form.set(`qty:${salmon}`, "2");
    form.set("name", "  Sam   Lee ");
    form.set("date", "2026-12-08");
    form.set("time", "18:00");
    const input = readOrderForm(form);
    expect(input.items).toEqual({ [salmon]: "2" });
    expect(input.name).toBe("Sam Lee");
    expect(input.phone).toBe("");
  });
});
