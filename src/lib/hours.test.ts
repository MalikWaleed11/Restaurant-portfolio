import { describe, expect, it } from "vitest";
import { site } from "@/data/site";
import {
  addDays,
  dayKeyFromISODate,
  describeOpenStatus,
  formatTime,
  getOpenStatus,
  getTimeSlots,
  zonedParts,
} from "@/lib/hours";

const tz = site.timeZone; // America/Los_Angeles (UTC-8 in December)

/** Builds a Date for a Portland wall-clock time in December (PST, UTC-8). */
const portland = (iso: string) => new Date(`${iso}-08:00`);

describe("formatTime", () => {
  it("formats 24h times as friendly 12h times", () => {
    expect(formatTime("17:00")).toBe("5 PM");
    expect(formatTime("17:30")).toBe("5:30 PM");
    expect(formatTime("00:15")).toBe("12:15 AM");
    expect(formatTime("12:00")).toBe("12 PM");
  });
});

describe("date helpers", () => {
  it("knows the day of week for a calendar date", () => {
    expect(dayKeyFromISODate("2026-12-07")).toBe("mon");
    expect(dayKeyFromISODate("2026-12-13")).toBe("sun");
  });

  it("adds days across month and year boundaries", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("reads wall-clock time in the restaurant's time zone", () => {
    // 02:00 UTC on Dec 8 is still 6pm on Dec 7 in Portland.
    const parts = zonedParts(new Date("2026-12-08T02:00:00Z"), tz);
    expect(parts).toEqual({ day: "mon", date: "2026-12-07", minutes: 18 * 60 });
  });
});

describe("getOpenStatus", () => {
  it("is open during service and reports closing time", () => {
    const status = getOpenStatus(portland("2026-12-08T19:00:00"), site.hours, tz);
    expect(status).toEqual({ isOpen: true, closesAt: "22:00" });
    expect(describeOpenStatus(status)).toBe("Open now · until 10 PM");
  });

  it("points to later today when it's before opening", () => {
    const status = getOpenStatus(portland("2026-12-08T10:00:00"), site.hours, tz);
    expect(describeOpenStatus(status)).toBe("Closed · opens today at 5 PM");
  });

  it("skips closed days (Monday) to the next service", () => {
    const status = getOpenStatus(portland("2026-12-07T12:00:00"), site.hours, tz);
    expect(describeOpenStatus(status)).toBe("Closed · opens Tue at 5 PM");
  });

  it("handles the gap between Sunday brunch and dinner", () => {
    const status = getOpenStatus(portland("2026-12-13T16:00:00"), site.hours, tz);
    expect(describeOpenStatus(status)).toBe("Closed · opens today at 5 PM");
  });

  it("treats closing time as closed", () => {
    const status = getOpenStatus(portland("2026-12-08T22:00:00"), site.hours, tz);
    expect(status.isOpen).toBe(false);
  });
});

describe("getTimeSlots", () => {
  it("offers half-hourly seatings until an hour before close", () => {
    const slots = getTimeSlots("2026-12-08", site.hours); // Tuesday 17:00–22:00
    expect(slots[0]).toBe("17:00");
    expect(slots.at(-1)).toBe("21:00");
    expect(slots).toHaveLength(9);
  });

  it("includes both Sunday services", () => {
    const slots = getTimeSlots("2026-12-13", site.hours);
    expect(slots).toContain("11:00");
    expect(slots).toContain("14:00");
    expect(slots).not.toContain("15:00");
    expect(slots).toContain("20:00");
  });

  it("returns nothing on closed days", () => {
    expect(getTimeSlots("2026-12-07", site.hours)).toEqual([]);
  });
});
