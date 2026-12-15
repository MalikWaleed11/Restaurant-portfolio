import { ANY_HOME, listings, VIEWING_TIMES } from "@/data/realty";
import { isValidEmail } from "@/lib/email";
import { addDays, dayKeyFromISODate, zonedParts } from "@/lib/hours";

/** Viewings can be booked from tomorrow up to this many days ahead. */
export const VIEWING_WINDOW_DAYS = 30;

export type ViewingInput = {
  name: string;
  email: string;
  phone: string;
  home: string;
  date: string;
  time: string;
  message: string;
};

export type ViewingField = keyof ViewingInput;
export type ViewingErrors = Partial<Record<ViewingField, string>>;

const PHONE_RE = /^[+()\d\s.-]{7,20}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const MESSAGE_MAX = 1000;

/** Reads the viewing fields out of a submitted form. */
export function readViewingForm(formData: FormData): ViewingInput {
  const text = (key: ViewingField) => String(formData.get(key) ?? "").trim();
  return {
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    home: text("home"),
    date: text("date"),
    time: text("time"),
    message: text("message"),
  };
}

/** The first and last dates a viewing can be booked for, in the agency's time zone. */
export function viewingDateRange(now: Date, timeZone: string) {
  const today = zonedParts(now, timeZone).date;
  return { first: addDays(today, 1), last: addDays(today, VIEWING_WINDOW_DAYS) };
}

/**
 * Validates a viewing request. Pure, so the server action and the unit tests
 * run exactly the same rules. `now` and the time zone decide what "tomorrow"
 * means: the agency's calendar, not the visitor's.
 */
export function validateViewing(
  input: ViewingInput,
  now: Date,
  timeZone: string,
): { ok: true; data: ViewingInput } | { ok: false; errors: ViewingErrors } {
  const errors: ViewingErrors = {};

  if (input.name.length < 2) errors.name = "Please tell us your name.";
  else if (input.name.length > 80) errors.name = "That name is a little long.";

  if (!isValidEmail(input.email)) errors.email = "Enter a valid email so we can confirm.";

  if (input.phone && !PHONE_RE.test(input.phone))
    errors.phone = "That phone number doesn't look right.";

  if (input.home !== ANY_HOME && !listings.some((l) => l.id === input.home))
    errors.home = "Choose a home, or pick “Not sure yet”.";

  const { first, last } = viewingDateRange(now, timeZone);
  if (!ISO_DATE_RE.test(input.date)) errors.date = "Pick a date for the viewing.";
  else if (input.date < first) errors.date = "Viewings can be booked from tomorrow.";
  else if (input.date > last) errors.date = `We book viewings up to ${VIEWING_WINDOW_DAYS} days ahead.`;
  else if (dayKeyFromISODate(input.date) === "sun") errors.date = "We don't show homes on Sundays.";

  if (!(VIEWING_TIMES as readonly string[]).includes(input.time))
    errors.time = "Pick a time of day.";
  else if (
    input.time === "Evening" &&
    ISO_DATE_RE.test(input.date) &&
    dayKeyFromISODate(input.date) === "sat"
  )
    errors.time = "Saturday viewings finish by 4 PM.";

  if (input.message.length > MESSAGE_MAX)
    errors.message = `Please keep it under ${MESSAGE_MAX} characters.`;

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: input };
}

const viewingDate = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** "Saturday, December 12" for an ISO date, with no time-zone drift. */
export function formatViewingDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return viewingDate.format(new Date(Date.UTC(y, m - 1, d)));
}
