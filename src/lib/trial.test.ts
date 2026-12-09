import { describe, expect, it } from "vitest";
import { firstName, readTrialForm, validateTrial, type TrialInput } from "@/lib/trial";

const good: TrialInput = {
  name: "Sam Lee",
  email: "sam@example.com",
  phone: "",
  goal: "Get stronger",
  start: "This week",
};

describe("validateTrial", () => {
  it("accepts a complete sign-up", () => {
    expect(validateTrial(good)).toEqual({ ok: true, data: good });
  });

  it("accepts a real-looking phone number", () => {
    expect(validateTrial({ ...good, phone: "+1 (512) 555-0186" }).ok).toBe(true);
  });

  it("explains every missing field at once", () => {
    const result = validateTrial({ name: "", email: "", phone: "", goal: "", start: "" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["email", "goal", "name", "start"]);
    expect(result.errors.name).toBe("Please tell us your name.");
    expect(result.errors.email).toBe("Enter a valid email so we can send your pass.");
  });

  it("rejects bad values", () => {
    const check = (over: Partial<TrialInput>) => {
      const result = validateTrial({ ...good, ...over });
      return result.ok ? {} : result.errors;
    };
    expect(check({ name: "S" })).toHaveProperty("name");
    expect(check({ name: "x".repeat(81) })).toHaveProperty("name");
    expect(check({ email: "sam@" })).toHaveProperty("email");
    expect(check({ phone: "call me" })).toHaveProperty("phone");
    expect(check({ goal: "Fly" })).toHaveProperty("goal");
    expect(check({ start: "Someday" })).toHaveProperty("start");
  });
});

describe("readTrialForm", () => {
  it("trims values and fills missing fields", () => {
    const form = new FormData();
    form.set("name", "  Sam Lee ");
    form.set("email", " sam@example.com");
    form.set("goal", "Lose fat");
    expect(readTrialForm(form)).toEqual({
      name: "Sam Lee",
      email: "sam@example.com",
      phone: "",
      goal: "Lose fat",
      start: "",
    });
  });
});

describe("firstName", () => {
  it("takes the first word", () => {
    expect(firstName("  Sam   Lee ")).toBe("Sam");
    expect(firstName("Cher")).toBe("Cher");
  });
});
