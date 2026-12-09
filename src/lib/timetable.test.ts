import { describe, expect, it } from "vitest";
import { timetable, type Session } from "@/data/gym";
import {
  canBook,
  describeSpots,
  endTime,
  sessionsOn,
  spotsLeft,
  toggleBooking,
  WEEK,
} from "@/lib/timetable";

const make = (over: Partial<Session> = {}): Session => ({
  id: "mon-06:00",
  day: "mon",
  start: "06:00",
  type: "strength",
  coach: "maya",
  capacity: 10,
  taken: 8,
  ...over,
});

describe("sessionsOn", () => {
  const sample = [
    make({ id: "a", start: "18:00", type: "hiit" }),
    make({ id: "b", start: "06:30", type: "strength" }),
    make({ id: "c", start: "12:00", type: "hiit" }),
    make({ id: "d", day: "tue", start: "07:00" }),
  ];

  it("returns one day's classes, earliest first", () => {
    expect(sessionsOn(sample, "mon").map((s) => s.id)).toEqual(["b", "c", "a"]);
  });

  it("filters by class type", () => {
    expect(sessionsOn(sample, "mon", "hiit").map((s) => s.id)).toEqual(["c", "a"]);
    expect(sessionsOn(sample, "mon", "mobility")).toEqual([]);
  });

  it("doesn't reorder the list it was given", () => {
    const before = sample.map((s) => s.id);
    sessionsOn(sample, "mon");
    expect(sample.map((s) => s.id)).toEqual(before);
  });
});

describe("spotsLeft and canBook", () => {
  it("counts free places", () => {
    expect(spotsLeft(make(), new Set())).toBe(2);
  });

  it("counts the visitor's own booking", () => {
    expect(spotsLeft(make(), new Set(["mon-06:00"]))).toBe(1);
  });

  it("never goes below zero", () => {
    expect(spotsLeft(make({ taken: 12 }), new Set())).toBe(0);
  });

  it("allows booking only with room and no booking yet", () => {
    expect(canBook(make(), new Set())).toBe(true);
    expect(canBook(make(), new Set(["mon-06:00"]))).toBe(false);
    expect(canBook(make({ taken: 10 }), new Set())).toBe(false);
  });
});

describe("toggleBooking", () => {
  it("books and un-books, returning a new set", () => {
    const empty = new Set<string>();
    const booked = toggleBooking(make(), empty);
    expect(booked).not.toBe(empty);
    expect([...booked]).toEqual(["mon-06:00"]);
    expect(empty.size).toBe(0);
    expect([...toggleBooking(make(), booked)]).toEqual([]);
  });

  it("refuses a full class", () => {
    expect(toggleBooking(make({ taken: 10 }), new Set()).size).toBe(0);
  });

  it("lets the last place go to the visitor, then the class is full", () => {
    const last = make({ taken: 9 });
    const booked = toggleBooking(last, new Set());
    expect(booked.has(last.id)).toBe(true);
    expect(spotsLeft(last, booked)).toBe(0);
  });
});

describe("endTime and describeSpots", () => {
  it("adds the class length", () => {
    expect(endTime("06:00", 60)).toBe("07:00");
    expect(endTime("07:15", 45)).toBe("08:00");
    expect(endTime("19:45", 50)).toBe("20:35");
  });

  it("words the places left", () => {
    expect(describeSpots(0)).toBe("Full");
    expect(describeSpots(1)).toBe("1 spot left");
    expect(describeSpots(6)).toBe("6 spots left");
  });
});

describe("the real timetable", () => {
  it("has unique ids and sane numbers", () => {
    expect(new Set(timetable.map((s) => s.id)).size).toBe(timetable.length);
    for (const s of timetable) {
      expect(WEEK).toContain(s.day);
      expect(s.start).toMatch(/^\d{2}:\d{2}$/);
      expect(s.taken).toBeGreaterThanOrEqual(0);
      expect(s.taken).toBeLessThanOrEqual(s.capacity);
    }
  });

  it("has a class every day", () => {
    for (const day of WEEK) expect(sessionsOn(timetable, day).length).toBeGreaterThan(0);
  });
});
