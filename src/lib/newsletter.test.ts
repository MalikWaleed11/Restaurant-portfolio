import { describe, expect, it } from "vitest";
import { validateNewsletterSignup } from "@/lib/newsletter";

describe("validateNewsletterSignup", () => {
  it("accepts a normal address and tidies it", () => {
    expect(validateNewsletterSignup("  Jamie@Example.com ")).toEqual({
      ok: true,
      email: "jamie@example.com",
    });
  });

  it("asks for an address when the field is empty", () => {
    expect(validateNewsletterSignup("   ")).toEqual({
      ok: false,
      error: "Please enter your email address.",
    });
    expect(validateNewsletterSignup(null)).toMatchObject({ ok: false });
  });

  it.each(["jamie", "jamie@example", "jamie @example.com", "@example.com"])(
    "rejects %j",
    (value) => {
      expect(validateNewsletterSignup(value)).toEqual({
        ok: false,
        error: "That doesn't look like an email address.",
      });
    },
  );

  it("rejects addresses longer than email allows", () => {
    expect(validateNewsletterSignup(`${"a".repeat(250)}@example.com`)).toMatchObject({
      ok: false,
    });
  });
});
