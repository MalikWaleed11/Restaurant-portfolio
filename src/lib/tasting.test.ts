import { describe, expect, it } from "vitest";
import { tasting } from "@/data/tasting";
import { MAX_PARTY_SIZE } from "@/lib/reservation";
import {
  clampGuests,
  formatUSD,
  pricePerGuest,
  tastingNote,
  tastingTotal,
  withTastingNote,
} from "@/lib/tasting";

describe("the tasting menu", () => {
  it("has six courses, each with a wine and a described photo", () => {
    expect(tasting.courses).toHaveLength(6);
    for (const course of tasting.courses) {
      expect(course.wine.length).toBeGreaterThan(3);
      expect(course.alt.length).toBeGreaterThan(10);
    }
  });

  it("prices per guest, with and without the pairing", () => {
    expect(pricePerGuest(false)).toBe(95);
    expect(pricePerGuest(true)).toBe(160);
    expect(tastingTotal({ guests: 4, pairing: false })).toBe(380);
    expect(tastingTotal({ guests: 4, pairing: true })).toBe(640);
  });

  it("keeps the guest count within the booking form's range", () => {
    expect(clampGuests(0)).toBe(1);
    expect(clampGuests(-3)).toBe(1);
    expect(clampGuests(2.6)).toBe(3);
    expect(clampGuests(99)).toBe(MAX_PARTY_SIZE);
    expect(clampGuests(Number.NaN)).toBe(1);
    expect(tastingTotal({ guests: 99, pairing: true })).toBe(160 * MAX_PARTY_SIZE);
  });

  it("formats money without cents", () => {
    expect(formatUSD(1600)).toBe("$1,600");
    expect(formatUSD(95)).toBe("$95");
  });
});

describe("the booking note", () => {
  it("says who is coming and whether they want the wine", () => {
    expect(tastingNote({ guests: 1, pairing: false })).toBe(
      "The Hearth Tasting for 1 guest, without the wine pairing.",
    );
    expect(tastingNote({ guests: 4, pairing: true })).toBe(
      "The Hearth Tasting for 4 guests, with the wine pairing.",
    );
  });

  it("goes on top of the guest's own notes", () => {
    const note = tastingNote({ guests: 2, pairing: true });
    expect(withTastingNote("", note)).toBe(note);
    expect(withTastingNote("  No shellfish, please.  ", note)).toBe(`${note}\nNo shellfish, please.`);
  });

  it("replaces an earlier tasting line instead of adding another", () => {
    const first = withTastingNote("Anniversary!", tastingNote({ guests: 2, pairing: false }));
    const second = withTastingNote(first, tastingNote({ guests: 3, pairing: true }));
    expect(second).toBe("The Hearth Tasting for 3 guests, with the wine pairing.\nAnniversary!");
  });

  it("stays within the notes limit", () => {
    const note = tastingNote({ guests: 2, pairing: true });
    expect(withTastingNote("x".repeat(600), note)).toHaveLength(500);
    expect(withTastingNote("x".repeat(600), note).startsWith(note)).toBe(true);
  });
});
