import {
  addDays,
  dayKeyFromISODate,
  getTimeSlots,
  zonedParts,
  type WeeklyHours,
} from "@/lib/hours";

export const MAX_PARTY_SIZE = 10;
export const BOOKING_WINDOW_DAYS = 60;

export type ReservationInput = {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  notes: string;
};

export type ReservationField = keyof ReservationInput;
export type FieldErrors = Partial<Record<ReservationField, string>>;

export type Reservation = Omit<ReservationInput, "guests"> & { guests: number };

export const OCCASIONS = [
  "None",
  "Birthday",
  "Anniversary",
  "Date night",
  "Business dinner",
  "Celebration",
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\d\s.-]{7,20}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Reads the reservation fields out of a submitted form. */
export function readReservationForm(formData: FormData): ReservationInput {
  const text = (key: ReservationField) =>
    String(formData.get(key) ?? "").trim();
  return {
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    date: text("date"),
    time: text("time"),
    guests: text("guests"),
    occasion: text("occasion") || "None",
    notes: text("notes"),
  };
}

type Options = { now: Date; hours: WeeklyHours; timeZone: string };

/**
 * Validates a booking request. This is a pure function, so the exact same
 * rules run on the server and in the unit tests.
 */
export function validateReservation(
  input: ReservationInput,
  { now, hours, timeZone }: Options,
): { ok: true; data: Reservation } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};

  if (input.name.length < 2) errors.name = "Please tell us your name.";
  else if (input.name.length > 80) errors.name = "That name is a little long.";

  if (!EMAIL_RE.test(input.email))
    errors.email = "Enter a valid email so we can confirm.";

  if (input.phone && !PHONE_RE.test(input.phone))
    errors.phone = "That phone number doesn't look right.";

  const guests = Number(input.guests);
  if (!Number.isInteger(guests) || guests < 1)
    errors.guests = "Choose how many guests are coming.";
  else if (guests > MAX_PARTY_SIZE)
    errors.guests = `For parties over ${MAX_PARTY_SIZE}, please call us about private dining.`;

  const today = zonedParts(now, timeZone);
  if (!ISO_DATE_RE.test(input.date)) {
    errors.date = "Pick a date.";
  } else if (input.date < today.date) {
    errors.date = "That date has already passed.";
  } else if (input.date > addDays(today.date, BOOKING_WINDOW_DAYS)) {
    errors.date = `We take bookings up to ${BOOKING_WINDOW_DAYS} days ahead.`;
  } else if (hours[dayKeyFromISODate(input.date)].length === 0) {
    errors.date = "We're closed that day — try another date.";
  }

  if (!errors.date) {
    const slots = getTimeSlots(input.date, hours);
    const isToday = input.date === today.date;
    const [h, m] = input.time.split(":").map(Number);
    const startsIn = h * 60 + m - today.minutes;

    if (!slots.includes(input.time)) errors.time = "Choose one of our seatings.";
    else if (isToday && startsIn < 60)
      errors.time = "Same-day bookings need at least an hour's notice.";
  }

  if (input.notes.length > 500)
    errors.notes = "Please keep notes under 500 characters.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { ...input, guests } };
}
