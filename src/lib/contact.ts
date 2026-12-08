import { isValidEmail } from "@/lib/email";

export const NAME_MAX = 100;
export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 5000;

export type ContactInput = { name: string; email: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;
export type ContactResult =
  | { ok: true; data: ContactInput }
  | { ok: false; errors: ContactErrors };

export function readContactForm(formData: FormData): ContactInput {
  const text = (key: string) => String(formData.get(key) ?? "");
  return { name: text("name"), email: text("email"), message: text("message") };
}

/** Checks a contact form submission and tidies it up. */
export function validateContactMessage(input: ContactInput): ContactResult {
  // One line for the name, so it's safe in a subject line.
  const name = input.name.replace(/\s+/g, " ").trim();
  const email = input.email.trim().toLowerCase();
  const message = input.message.replace(/\r\n?/g, "\n").trim();
  const errors: ContactErrors = {};

  if (name === "") errors.name = "Please tell me your name.";
  else if (name.length > NAME_MAX) errors.name = "That name is too long.";

  if (email === "") errors.email = "Please enter your email so I can reply.";
  else if (!isValidEmail(email)) errors.email = "That doesn't look like an email address.";

  if (message === "") errors.message = "Please write a message.";
  else if (message.length < MESSAGE_MIN) {
    errors.message = "Tell me a little more: a sentence or two is perfect.";
  } else if (message.length > MESSAGE_MAX) {
    errors.message = `That's a bit long. Please keep it under ${MESSAGE_MAX.toLocaleString("en-US")} characters.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name, email, message } };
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
export function composeContactEmail({ name, email, message }: ContactInput) {
  const subject = `New project enquiry from ${name}`;
  const text = [
    `${name} <${email}> sent a message through your portfolio.`,
    "",
    message,
    "",
    "Reply to this email to answer them.",
  ].join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#171411">
  <p style="margin:0 0 16px"><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)}) sent a message through your portfolio.</p>
  <p style="margin:0 0 16px;padding:16px;border-left:3px solid #e8873a;background:#f4ecdd;white-space:pre-wrap">${escapeHtml(message)}</p>
  <p style="margin:0;color:#6b6257">Reply to this email to answer them.</p>
</div>`;
  return { subject, text, html };
}

export type ContactSetup = {
  /** True when the form can send: RESEND_API_KEY is set to something. */
  ready: boolean;
  /** Which Vercel environment this deployment runs in ("local" off Vercel). */
  environment: string;
  /** What looks wrong, in plain words. Never includes the key itself. */
  problems: string[];
};

/**
 * Checks the email setup without revealing the key, to explain why the form
 * can't send (a missing or misnamed variable, or a key pasted into the name).
 */
export function describeContactSetup(env: Record<string, string | undefined>): ContactSetup {
  const environment = env.VERCEL_ENV ?? "local";
  const key = env.RESEND_API_KEY?.trim() ?? "";
  const names = Object.keys(env);
  const problems: string[] = [];

  if ("RESEND_API_KEY" in env && key === "") {
    problems.push("RESEND_API_KEY is set but empty.");
  } else if (key === "") {
    problems.push(`RESEND_API_KEY isn't available in the ${environment} environment.`);
  } else if (!key.startsWith("re_")) {
    problems.push("RESEND_API_KEY doesn't start with re_, so it isn't a Resend API key.");
  }

  // A variable named like the key, under a slightly different name.
  const lookalikes = names.filter(
    (name) => name !== "RESEND_API_KEY" && /resend/i.test(name) && !/^re_/i.test(name),
  );
  if (lookalikes.length > 0) {
    problems.push(`Found a similar variable name: ${lookalikes.join(", ")}. It must be exactly RESEND_API_KEY.`);
  }

  // The key typed into the name box: report it, but never repeat it.
  if (names.some((name) => /^re_[A-Za-z0-9_]{16,}$/.test(name))) {
    problems.push("A variable's name looks like a Resend key: the name and value boxes are probably swapped.");
  }

  return { ready: key !== "", environment, problems };
}
