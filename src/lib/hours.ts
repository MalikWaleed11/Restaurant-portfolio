import type { DayKey, Service } from "@/data/site";

export type WeeklyHours = Record<DayKey, readonly Service[]>;

export const DAY_KEYS: readonly DayKey[] = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
];

export const DAY_NAMES: Record<DayKey, string> = {
  sun: "Sunday",
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
};

/** "17:30" -> 1050 (minutes after midnight). */
export function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

/** 1050 -> "17:30" */
export function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** "17:30" -> "5:30 PM", "17:00" -> "5 PM" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0
    ? `${hour12} ${suffix}`
    : `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Making a formatter is slow next to using one, so each zone's is kept. */
const zonedFormats = new Map<string, Intl.DateTimeFormat>();
function zonedFormat(timeZone: string) {
  let format = zonedFormats.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
    zonedFormats.set(timeZone, format);
  }
  return format;
}

/**
 * The wall-clock date and time at `now` in the given IANA time zone.
 * Computing this explicitly means "open now" is correct for every visitor,
 * wherever they happen to be browsing from.
 */
export function zonedParts(now: Date, timeZone: string) {
  const parts = zonedFormat(timeZone).formatToParts(now);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";

  const day = get("weekday").toLowerCase().slice(0, 3) as DayKey;
  return {
    day,
    date: `${get("year")}-${get("month")}-${get("day")}`,
    minutes: Number(get("hour")) * 60 + Number(get("minute")),
  };
}

/** Day of week for an ISO calendar date ("2026-12-08" -> "tue"). */
export function dayKeyFromISODate(isoDate: string): DayKey {
  const [y, m, d] = isoDate.split("-").map(Number);
  return DAY_KEYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** Adds `days` to an ISO calendar date without any time-zone drift. */
export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

export type OpenStatus =
  | { isOpen: true; closesAt: string }
  | { isOpen: false; opensAt: string; opensDay: DayKey; opensToday: boolean }
  | { isOpen: false; opensAt: null };

/** Works out whether the restaurant is open at `now`, and what happens next. */
export function getOpenStatus(
  now: Date,
  hours: WeeklyHours,
  timeZone: string,
): OpenStatus {
  const { day, minutes } = zonedParts(now, timeZone);

  for (const s of hours[day]) {
    if (minutes >= toMinutes(s.open) && minutes < toMinutes(s.close)) {
      return { isOpen: true, closesAt: s.close };
    }
  }

  // Look for the next service, starting later today and moving forward a week.
  const start = DAY_KEYS.indexOf(day);
  for (let offset = 0; offset < 8; offset++) {
    const key = DAY_KEYS[(start + offset) % 7];
    const next = hours[key].find(
      (s) => offset > 0 || toMinutes(s.open) > minutes,
    );
    if (next) {
      return {
        isOpen: false,
        opensAt: next.open,
        opensDay: key,
        opensToday: offset === 0,
      };
    }
  }

  return { isOpen: false, opensAt: null };
}

export function describeOpenStatus(status: OpenStatus): string {
  if (status.isOpen) return `Open now · until ${formatTime(status.closesAt)}`;
  if (status.opensAt === null) return "Temporarily closed";
  const when = status.opensToday
    ? "today"
    : DAY_NAMES[status.opensDay].slice(0, 3);
  return `Closed · opens ${when} at ${formatTime(status.opensAt)}`;
}

/**
 * Bookable time slots for a given date. The last seating is one hour before
 * close so the kitchen isn't rushing anyone.
 */
export function getTimeSlots(
  isoDate: string,
  hours: WeeklyHours,
  { interval = 30, lastSeatingBeforeClose = 60 } = {},
): string[] {
  const slots: string[] = [];
  for (const s of hours[dayKeyFromISODate(isoDate)]) {
    const last = toMinutes(s.close) - lastSeatingBeforeClose;
    for (let t = toMinutes(s.open); t <= last; t += interval) {
      slots.push(fromMinutes(t));
    }
  }
  return slots;
}
