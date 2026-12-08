"use server";

import { site } from "@/data/site";
import { validateNewsletterSignup } from "@/lib/newsletter";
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
