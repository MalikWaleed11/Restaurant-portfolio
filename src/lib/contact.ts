import { isValidEmail } from "@/lib/email";

export const NAME_MAX = 100;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;

/** Phone is optional: a second way to reach someone if a reply bounces. */
export type ContactInput = { name: string; email: string; phone: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;
export type ContactResult =
  | { ok: true; data: ContactInput }
  | { ok: false; errors: ContactErrors };

export function readContactForm(formData: FormData): ContactInput {
  const text = (key: string) => String(formData.get(key) ?? "");
  return { name: text("name"), email: text("email"), phone: text("phone"), message: text("message") };
}

const PHONE_CHARACTERS = /^[+()\d\s.-]+$/;

/** Digits with the usual separators, 7 to 15 digits long (the longest international number). */
export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "").length;
  return PHONE_CHARACTERS.test(value) && digits >= 7 && digits <= 15;
}

/** Checks a contact form submission and tidies it up. */
export function validateContactMessage(input: ContactInput): ContactResult {
  // One line for the name, so it's safe in a subject line.
  const name = input.name.replace(/\s+/g, " ").trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.replace(/\s+/g, " ").trim();
  const message = input.message.replace(/\r\n?/g, "\n").trim();
  const errors: ContactErrors = {};

  if (name === "") errors.name = "Please tell me your name.";
  else if (name.length > NAME_MAX) errors.name = "That name is too long.";

  if (email === "") errors.email = "Please enter your email so I can reply.";
  else if (!isValidEmail(email)) errors.email = "That doesn't look like an email address.";

  if (phone !== "" && !isValidPhone(phone)) errors.phone = "That doesn't look like a phone number.";

  if (message === "") errors.message = "Please write a message.";
  else if (message.length < MESSAGE_MIN) {
    errors.message = "Tell me a little more: a sentence or two is perfect.";
  } else if (message.length > MESSAGE_MAX) {
    errors.message = `That's a bit long. Please keep it under ${MESSAGE_MAX.toLocaleString("en-US")} characters.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name, email, phone, message } };
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * The email that lands in my inbox. Everything the visitor typed is escaped
 * in the HTML version, so a message can't inject markup or links.
 */
export function composeContactEmail({ name, email, phone, message }: ContactInput) {
  const subject = `New project enquiry from ${name}`;
  const text = [
    `${name} <${email}> sent a message through your portfolio.`,
    ...(phone ? [`Phone: ${phone}`] : []),
    "",
    message,
    "",
    "Reply to this email to answer them.",
  ].join("\n");
  // The phone number is a link, so it can be called with one tap.
  const phoneLine = phone
    ? `\n  <p style="margin:0 0 16px">Phone: <a href="tel:${phone.replace(/[^+\d]/g, "")}" style="color:#c4651f">${escapeHtml(phone)}</a></p>`
    : "";
  const html = `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#171411">
  <p style="margin:0 0 16px"><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)}) sent a message through your portfolio.</p>${phoneLine}
  <p style="margin:0 0 16px;padding:16px;border-left:3px solid #e8873a;background:#f4ecdd;white-space:pre-wrap">${escapeHtml(message)}</p>
  <p style="margin:0;color:#6b6257">Reply to this email to answer them.</p>
</div>`;
  return { subject, text, html };
}

/** Resend API keys are "re_" followed by letters, digits and underscores. */
const RESEND_KEY = /^re_[A-Za-z0-9_]{16,}$/;

/**
 * Finds the Resend API key: RESEND_API_KEY, or else a variable whose *name*
 * is the key. Vercel labels the name box "Key", so it's easy to paste the
 * API key there; the site still works when that happens.
 */
export function findResendKey(env: Record<string, string | undefined>): string | undefined {
  const named = env.RESEND_API_KEY?.trim();
  if (named) return named;
  return Object.keys(env).find((name) => RESEND_KEY.test(name));
}

/**
 * Where the contact form and new-review notices are delivered: my public
 * address, unless CONTACT_TO_EMAIL names another inbox. Until a domain is
 * verified in Resend, its onboarding sender only delivers to the Resend
 * account's own email, so if that isn't the public address, put it there.
 */
export function inboxFor(env: Record<string, string | undefined>, shown: string): string {
  return env.CONTACT_TO_EMAIL?.trim() || shown;
}

export type ContactSetup = {
  /** True when the form can send: a Resend key was found. */
  ready: boolean;
  /** Which Vercel environment this deployment runs in ("local" off Vercel). */
  environment: string;
  /** What looks wrong, in plain words. Never includes the key itself. */
  problems: string[];
  /** Where messages are delivered, without naming the address. */
  inbox: "the address in CONTACT_TO_EMAIL" | "the public address on the site";
};

/**
 * Checks the email setup without revealing the key, to explain why the form
 * can't send (a missing or misnamed variable, or a key pasted into the name).
 */
export function describeContactSetup(env: Record<string, string | undefined>): ContactSetup {
  const environment = env.VERCEL_ENV ?? "local";
  const named = env.RESEND_API_KEY?.trim() ?? "";
  const names = Object.keys(env);
  const swapped = named === "" && names.some((name) => RESEND_KEY.test(name));
  const problems: string[] = [];

  if (swapped) {
    problems.push(
      "The key is in a variable's name instead of its value. The form still sends, but for a tidy setup name the variable RESEND_API_KEY and put the key in its value.",
    );
  } else if ("RESEND_API_KEY" in env && named === "") {
    problems.push("RESEND_API_KEY is set but empty.");
  } else if (named === "") {
    problems.push(`RESEND_API_KEY isn't available in the ${environment} environment.`);
  } else if (!named.startsWith("re_")) {
    problems.push("RESEND_API_KEY doesn't start with re_, so it isn't a Resend API key.");
  }

  // The variable under a slightly different name.
  const lookalikes = names.filter(
    (name) => name !== "RESEND_API_KEY" && /resend/i.test(name) && /key/i.test(name) && !/^re_/i.test(name),
  );
  if (lookalikes.length > 0) {
    problems.push(`Found a similar variable name: ${lookalikes.join(", ")}. It must be exactly RESEND_API_KEY.`);
  }

  return {
    ready: findResendKey(env) !== undefined,
    environment,
    problems,
    inbox: env.CONTACT_TO_EMAIL?.trim() ? "the address in CONTACT_TO_EMAIL" : "the public address on the site",
  };
}
