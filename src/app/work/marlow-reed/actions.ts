"use server";

import { agency, agents, ANY_HOME, listings } from "@/data/realty";
import { firstName } from "@/lib/trial";
import {
  formatViewingDate,
  readViewingForm,
  validateViewing,
  type ViewingErrors,
  type ViewingInput,
} from "@/lib/viewing";

export type ViewingState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: ViewingErrors; values: ViewingInput }
  | {
      status: "success";
      reference: string;
      name: string;
      home: string;
      when: string;
      agent: string;
    };

/**
 * Handles the agency's viewing form. The rules run here on the server, and
 * the unit tests cover the same function.
 *
 * This is a portfolio demo, so nothing is stored or emailed. A real agency
 * would save the request here and let the listing agent know.
 */
export async function requestViewing(
  _previous: ViewingState,
  formData: FormData,
): Promise<ViewingState> {
  // Honeypot: people never see or fill this field, bots usually do.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "idle" };
  }

  const input = readViewingForm(formData);
  const result = validateViewing(input, new Date(), agency.timeZone);
  if (!result.ok) {
    return {
      status: "error",
      message: "Please check the highlighted fields and try again.",
      errors: result.errors,
      values: input,
    };
  }

  const { data } = result;
  const home = data.home === ANY_HOME ? null : listings.find((l) => l.id === data.home);
  // The listing agent confirms; a general chat goes to whoever covers the most areas.
  const agent = agents[home?.agent ?? "tom"];

  return {
    status: "success",
    reference: `MR-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
    name: firstName(data.name),
    home: home ? `${home.title}, ${home.street}` : "A chat with one of our agents",
    when: `${formatViewingDate(data.date)}, ${data.time.toLowerCase()}`,
    agent: agent.name.split(" ")[0],
  };
}
