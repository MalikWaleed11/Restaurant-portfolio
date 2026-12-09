import { describe, expect, it } from "vitest";
import { ANY_HOME } from "@/data/realty";
import {
  formatViewingDate,
  readViewingForm,
  validateViewing,
  viewingDateRange,
  type ViewingInput,
} from "@/lib/viewing";

const TZ = "America/Los_Angeles";
// Wednesday, December 9, 2026, 10:00 AM in San Diego.
const now = new Date("2026-12-09T18:00:00Z");

const good: ViewingInput = {
  name: "Jordan Lee",
  email: "jordan@example.com",
  phone: "",
  home: "calle-serena",
  date: "2026-12-12", // a Saturday
  time: "Morning",
  message: "",
};

const errorsFor = (over: Partial<ViewingInput>, at = now) => {
  const result = validateViewing({ ...good, ...over }, at, TZ);
  return result.ok ? {} : result.errors;
};

describe("validateViewing", () => {
  it("accepts a complete request", () => {
    expect(validateViewing(good, now, TZ)).toEqual({ ok: true, data: good });
  });

  it("accepts “not sure yet” instead of a home", () => {
    expect(errorsFor({ home: ANY_HOME })).toEqual({});
  });

  it("explains every missing field at once", () => {
    const result = validateViewing(
      { name: "", email: "", phone: "", home: "", date: "", time: "", message: "" },
      now,
      TZ,
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["date", "email", "home", "name", "time"]);
  });

  it("books from tomorrow, in the agency's time zone", () => {
    expect(errorsFor({ date: "2026-12-09" }).date).toBe("Viewings can be booked from tomorrow.");
    expect(errorsFor({ date: "2026-12-10" })).toEqual({});
    // 11 PM on the 9th in San Diego is already the 10th in UTC.
    const lateEvening = new Date("2026-12-10T07:00:00Z");
    expect(errorsFor({ date: "2026-12-10" }, lateEvening)).toEqual({});
  });

  it("books up to 30 days ahead", () => {
    expect(errorsFor({ date: "2027-01-08" })).toEqual({});
    expect(errorsFor({ date: "2027-01-09" }).date).toBe("We book viewings up to 30 days ahead.");
  });

  it("doesn't book Sundays or Saturday evenings", () => {
    expect(errorsFor({ date: "2026-12-13" }).date).toBe("We don't show homes on Sundays.");
    expect(errorsFor({ time: "Evening" }).time).toBe("Saturday viewings finish by 4 PM.");
    expect(errorsFor({ date: "2026-12-11", time: "Evening" })).toEqual({});
  });

  it("rejects bad values", () => {
    expect(errorsFor({ name: "J" })).toHaveProperty("name");
    expect(errorsFor({ email: "jordan@" })).toHaveProperty("email");
    expect(errorsFor({ phone: "call me" })).toHaveProperty("phone");
    expect(errorsFor({ home: "made-up-home" })).toHaveProperty("home");
    expect(errorsFor({ date: "12/12/2026" })).toHaveProperty("date");
    expect(errorsFor({ time: "Midnight" })).toHaveProperty("time");
    expect(errorsFor({ message: "x".repeat(1001) })).toHaveProperty("message");
  });
});

describe("helpers", () => {
  it("gives the bookable date range", () => {
    expect(viewingDateRange(now, TZ)).toEqual({ first: "2026-12-10", last: "2027-01-08" });
  });

  it("formats a date without drifting a day", () => {
    expect(formatViewingDate("2026-12-12")).toBe("Saturday, December 12");
  });

  it("reads and trims the form", () => {
    const form = new FormData();
    form.set("name", " Jordan Lee ");
    form.set("home", "calle-serena");
    expect(readViewingForm(form)).toEqual({
      name: "Jordan Lee",
      email: "",
      phone: "",
      home: "calle-serena",
      date: "",
      time: "",
      message: "",
    });
  });
});
