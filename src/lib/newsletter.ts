import { isValidEmail } from "@/lib/email";

export type NewsletterResult =
  | { ok: true; email: string }
  | { ok: false; error: string };

/** Checks a newsletter sign-up and tidies the address (trimmed, lower case). */
export function validateNewsletterSignup(raw: unknown): NewsletterResult {
  const email = String(raw ?? "").trim().toLowerCase();
  if (email === "") return { ok: false, error: "Please enter your email address." };
  if (!isValidEmail(email)) {
    return { ok: false, error: "That doesn't look like an email address." };
  }
  return { ok: true, email };
}
