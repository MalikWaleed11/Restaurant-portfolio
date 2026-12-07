import { describe, expect, it } from "vitest";
import { site } from "@/data/site";
import {
  MAX_PARTY_SIZE,
  readReservationForm,
  validateReservation,
  type ReservationInput,
} from "@/lib/reservation";

// "Now" is Tuesday 8 Dec 2026, 4:15pm in Portland.
const now = new Date("2026-12-08T16:15:00-08:00");
const options = { now, hours: site.hours, timeZone: site.timeZone };

const valid: ReservationInput = {
  name: "Jamie Rivera",
  email: "jamie@example.com",
  phone: "",
  date: "2026-12-10",
  time: "19:30",
  guests: "4",
  occasion: "Birthday",
  notes: "",
};

const errorsFor = (overrides: Partial<ReservationInput>) => {
  const result = validateReservation({ ...valid, ...overrides }, options);
  return result.ok ? {} : result.errors;
};

describe("validateReservation", () => {
  it("accepts a complete booking and converts guests to a number", () => {
    const result = validateReservation(valid, options);
    expect(result).toEqual({ ok: true, data: { ...valid, guests: 4 } });
  });

  it("requires a name and a valid email", () => {
    expect(errorsFor({ name: "J" }).name).toBeDefined();
    expect(errorsFor({ email: "not-an-email" }).email).toBeDefined();
  });

  it("only checks the phone number when one is given", () => {
    expect(errorsFor({ phone: "" }).phone).toBeUndefined();
    expect(errorsFor({ phone: "+1 (503) 555-0100" }).phone).toBeUndefined();
    expect(errorsFor({ phone: "call me" }).phone).toBeDefined();
  });

  it("limits party size", () => {
    expect(errorsFor({ guests: "0" }).guests).toBeDefined();
    expect(errorsFor({ guests: String(MAX_PARTY_SIZE + 1) }).guests).toMatch(
      /private dining/,
    );
  });

  it("rejects past dates, closed days and dates too far ahead", () => {
    expect(errorsFor({ date: "2026-12-07" }).date).toMatch(/passed/);
    expect(errorsFor({ date: "2026-12-14" }).date).toMatch(/closed/); // Monday
    expect(errorsFor({ date: "2027-03-01" }).date).toMatch(/days ahead/);
  });

  it("only allows real seatings", () => {
    expect(errorsFor({ time: "19:15" }).time).toBeDefined();
    expect(errorsFor({ time: "21:30" }).time).toBeDefined(); // too close to close
  });

  it("needs an hour's notice for same-day bookings", () => {
    expect(errorsFor({ date: "2026-12-08", time: "17:00" }).time).toMatch(/notice/);
    expect(errorsFor({ date: "2026-12-08", time: "17:30" }).time).toBeUndefined();
  });
});

describe("readReservationForm", () => {
  it("trims values and defaults the occasion", () => {
    const form = new FormData();
    form.set("name", "  Jamie  ");
    form.set("email", "jamie@example.com ");
    expect(readReservationForm(form)).toMatchObject({
      name: "Jamie",
      email: "jamie@example.com",
      occasion: "None",
      phone: "",
    });
  });
});
