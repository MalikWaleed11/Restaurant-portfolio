import { TRIAL_GOALS, TRIAL_STARTS } from "@/data/gym";
import { isValidEmail } from "@/lib/email";

export type TrialInput = {
  name: string;
  email: string;
  phone: string;
  goal: string;
  start: string;
};

export type TrialField = keyof TrialInput;
export type TrialErrors = Partial<Record<TrialField, string>>;

const PHONE_RE = /^[+()\d\s.-]{7,20}$/;

/** Reads the free-week fields out of a submitted form. */
export function readTrialForm(formData: FormData): TrialInput {
  const text = (key: TrialField) => String(formData.get(key) ?? "").trim();
  return {
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    goal: text("goal"),
    start: text("start"),
  };
}

/**
 * Validates a free-week sign-up. Pure, so the server action and the unit
 * tests run exactly the same rules.
 */
export function validateTrial(
  input: TrialInput,
): { ok: true; data: TrialInput } | { ok: false; errors: TrialErrors } {
  const errors: TrialErrors = {};

  if (input.name.length < 2) errors.name = "Please tell us your name.";
  else if (input.name.length > 80) errors.name = "That name is a little long.";

  if (!isValidEmail(input.email)) errors.email = "Enter a valid email so we can send your pass.";

  if (input.phone && !PHONE_RE.test(input.phone))
    errors.phone = "That phone number doesn't look right.";

  if (!(TRIAL_GOALS as readonly string[]).includes(input.goal))
    errors.goal = "Pick the goal that fits best.";

  if (!(TRIAL_STARTS as readonly string[]).includes(input.start))
    errors.start = "Let us know when you'd like to start.";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: input };
}

/** "Sam Lee" → "Sam". */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
