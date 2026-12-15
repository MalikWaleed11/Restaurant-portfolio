"use server";

import { createHash } from "node:crypto";
import { Resend } from "resend";
import { me } from "@/data/portfolio";
import { site } from "@/data/site";
import {
  composeContactEmail,
  describeContactSetup,
  findResendKey,
  inboxFor,
  readContactForm,
  validateContactMessage,
  type ContactErrors,
  type ContactInput,
} from "@/lib/contact";
import { canReceiveMail } from "@/lib/mail-domain";
import { validateNewsletterSignup } from "@/lib/newsletter";
import {
  readOrderForm,
  validateOrder,
  type OrderErrors,
  type OrderInput,
  type PlacedOrder,
} from "@/lib/order";
import {
  readReservationForm,
  validateReservation,
  type FieldErrors,
  type Reservation,
  type ReservationInput,
} from "@/lib/reservation";

export type ReservationState =
  | { status: "idle" }
  | {
      status: "error";
      message: string;
      errors: FieldErrors;
      values: ReservationInput;
    }
  | { status: "success"; confirmation: string; reservation: Reservation };

/**
 * Handles the booking form. Validation runs here on the server (never trust
 * the browser), using the same rules that the unit tests cover.
 *
 * This is a portfolio demo, so nothing is stored. In production this is
 * where you would save the booking to a database and send a confirmation
 * email.
 */
export async function requestReservation(
  _previous: ReservationState,
  formData: FormData,
): Promise<ReservationState> {
  // Honeypot: real people never see or fill this field, bots usually do.
  if (String(formData.get("company") ?? "") !== "") {
    return { status: "idle" };
  }

  const input = readReservationForm(formData);
  const result = validateReservation(input, {
    now: new Date(),
    hours: site.hours,
    timeZone: site.timeZone,
  });

  if (!result.ok) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: result.errors,
      values: input,
    };
  }

  const confirmation = `CS-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  return { status: "success", confirmation, reservation: result.data };
}

export type OrderState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: OrderErrors; values: OrderInput }
  | { status: "success"; reference: string; order: PlacedOrder };

/**
 * Handles a pickup order. Prices and pickup times are worked out again here
 * from the menu and opening hours, so a changed form can't order a $1 steak.
 * Like the booking form, it's a demo: nothing is sent to a kitchen.
 */
export async function placeOrder(_previous: OrderState, formData: FormData): Promise<OrderState> {
  if (String(formData.get("company") ?? "") !== "") return { status: "idle" };

  const input = readOrderForm(formData);
  const result = validateOrder(input, { now: new Date(), hours: site.hours, timeZone: site.timeZone });
  if (!result.ok) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: result.errors,
      values: input,
    };
  }

  const reference = `PU-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  return { status: "success", reference, order: result.data };
}

export type NewsletterState =
  | { status: "idle" }
  | { status: "error"; message: string; email: string }
  | { status: "success"; email: string };

/**
 * Handles the newsletter sign-up in the footer. Like the booking form, this
 * is a demo: a real site would add the address to its mailing list here.
 */
export async function subscribeToNewsletter(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  // Honeypot, as on the booking form.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "idle" };
  }

  const result = validateNewsletterSignup(formData.get("email"));
  if (!result.ok) {
    return {
      status: "error",
      message: result.error,
      email: String(formData.get("email") ?? ""),
    };
  }
  return { status: "success", email: result.email };
}

export type ContactState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: ContactErrors; values: ContactInput }
  | { status: "success"; name: string; email: string };

/**
 * Handles the portfolio's contact form: checks the message, then emails it to
 * me through Resend, with Reply-To set to the visitor so I can answer
 * straight from my inbox.
 *
 * RESEND_API_KEY is added to the Vercel project by the Resend integration.
 * Until a domain is verified in Resend, mail goes out from Resend's own
 * onboarding address, which can only deliver to the Resend account's email:
 * CONTACT_TO_EMAIL points the form there when that isn't my public address.
 * After verifying one, set CONTACT_FROM_EMAIL to an address on it.
 */
export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: real people never see or fill this field, bots usually do.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "idle" };
  }

  const values = readContactForm(formData);
  const result = validateContactMessage(values);
  if (!result.ok) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: result.errors,
      values,
    };
  }

  // An address whose domain can't take email would only bounce my reply.
  const domain = result.data.email.slice(result.data.email.lastIndexOf("@") + 1);
  if (!(await canReceiveMail(domain))) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: { email: `Email can't be delivered to “${domain}”. Please check for a typo.` },
      values,
    };
  }

  const failed: ContactState = {
    status: "error",
    message: `Sorry, your message couldn't be sent. Please email me directly at ${me.email}.`,
    errors: {},
    values,
  };

  const apiKey = findResendKey(process.env);
  if (!apiKey) {
    const { problems } = describeContactSetup(process.env);
    console.error(`Contact form: the message wasn't sent. ${problems.join(" ")}`);
    return failed;
  }

  const { name, email, message } = result.data;
  const from = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";
  // The same message sent twice (a double click, a retry) is only emailed once.
  const fingerprint = createHash("sha256").update(`${email}\n${message}`).digest("hex").slice(0, 32);

  const { error } = await new Resend(apiKey).emails.send(
    {
      from: `Portfolio contact form <${from}>`,
      to: [inboxFor(process.env, me.email)],
      replyTo: email,
      ...composeContactEmail(result.data),
    },
    { idempotencyKey: `contact-form/${fingerprint}` },
  );

  if (error) {
    console.error(`Contact form: Resend didn't send the message (${error.name}): ${error.message}`);
    return failed;
  }
  return { status: "success", name: name.split(" ")[0], email };
}
