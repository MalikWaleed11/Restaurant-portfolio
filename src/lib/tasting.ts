import { tasting } from "@/data/tasting";
import { MAX_PARTY_SIZE } from "@/lib/reservation";

/** Sent on `window` when someone books the tasting menu, so the booking form can fill itself in. */
export const TASTING_EVENT = "cinder:tasting";

export type TastingChoice = { guests: number; pairing: boolean };

/** Keeps the guest count within what the booking form takes. */
export function clampGuests(guests: number): number {
  if (!Number.isFinite(guests)) return 1;
  return Math.min(MAX_PARTY_SIZE, Math.max(1, Math.round(guests)));
}

/** Price per guest, with or without the wine pairing. */
export function pricePerGuest(pairing: boolean): number {
  return tasting.price + (pairing ? tasting.pairing : 0);
}

/** What the whole table pays, before tax and tip. */
export function tastingTotal({ guests, pairing }: TastingChoice): number {
  return pricePerGuest(pairing) * clampGuests(guests);
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const formatUSD = (amount: number) => usd.format(amount);

/** The line added to the booking's notes, e.g. "The Hearth Tasting for 4 guests, with the wine pairing." */
export function tastingNote({ guests, pairing }: TastingChoice): string {
  const n = clampGuests(guests);
  return `${tasting.name} for ${n} ${n === 1 ? "guest" : "guests"}, ${pairing ? "with" : "without"} the wine pairing.`;
}

/**
 * Puts the tasting line at the top of the notes, replacing one added
 * earlier and keeping whatever the guest typed, within `max` characters.
 */
export function withTastingNote(notes: string, note: string, max = 500): string {
  const rest = notes
    .split("\n")
    .filter((line) => !line.startsWith(`${tasting.name} for `))
    .join("\n")
    .trim();
  if (!rest) return note.slice(0, max);
  return `${note}\n${rest}`.slice(0, max);
}
