"use server";

import {
  firstName,
  readTrialForm,
  validateTrial,
  type TrialErrors,
  type TrialInput,
} from "@/lib/trial";

export type TrialState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: TrialErrors; values: TrialInput }
  | { status: "success"; pass: string; name: string; start: string };

/**
 * Handles the gym's free-week form. The rules run here on the server, and
 * the unit tests cover the same function.
 *
 * This is a portfolio demo, so nothing is stored or emailed. A real gym
 * would save the member here and send their pass by email.
 */
export async function claimFreeWeek(
  _previous: TrialState,
  formData: FormData,
): Promise<TrialState> {
  // Honeypot: people never see or fill this field, bots usually do.
  if (String(formData.get("company") ?? "") !== "") {
    return { status: "idle" };
  }

  const input = readTrialForm(formData);
  const result = validateTrial(input);
  if (!result.ok) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: result.errors,
      values: input,
    };
  }

  const pass = `VOLT-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
  return { status: "success", pass, name: firstName(result.data.name), start: result.data.start };
}
