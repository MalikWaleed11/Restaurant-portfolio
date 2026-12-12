import { describe, expect, it } from "vitest";
import { editDistance, suggestEmail } from "@/lib/email-suggest";

describe("editDistance", () => {
  it("counts added, removed, changed and swapped letters", () => {
    expect(editDistance("gmail.com", "gmail.com")).toBe(0);
    expect(editDistance("gmai.com", "gmail.com")).toBe(1);
    expect(editDistance("gmaill.com", "gmail.com")).toBe(1);
    expect(editDistance("gnail.com", "gmail.com")).toBe(1);
    expect(editDistance("gmial.com", "gmail.com")).toBe(1);
    expect(editDistance("gmial.co", "gmail.com")).toBe(2);
  });
});

describe("suggestEmail", () => {
  it("fixes common slips in the big providers", () => {
    const fixes: Record<string, string> = {
      "jamie@gmial.com": "jamie@gmail.com",
      "jamie@gamil.com": "jamie@gmail.com",
      "jamie@gmail.co": "jamie@gmail.com",
      "jamie@gmail.con": "jamie@gmail.com",
      "jamie@gmial.co": "jamie@gmail.com",
      "jamie@gmail": "jamie@gmail.com",
      "jamie@hotmial.com": "jamie@hotmail.com",
      "jamie@yaho.com": "jamie@yahoo.com",
      "jamie@outlok.com": "jamie@outlook.com",
      "jamie@icloud.co": "jamie@icloud.com",
    };
    for (const [typed, meant] of Object.entries(fixes)) expect(suggestEmail(typed), typed).toBe(meant);
  });

  it("keeps the part before the @ as typed, and ignores spaces around it", () => {
    expect(suggestEmail("  Jamie.Rivera+site@GMIAL.com ")).toBe("Jamie.Rivera+site@gmail.com");
  });

  it("fixes an obvious slip in any domain's ending", () => {
    expect(suggestEmail("jamie@bakery.con")).toBe("jamie@bakery.com");
    expect(suggestEmail("jamie@studio.co.ogr")).toBe("jamie@studio.co.org");
  });

  it("leaves correct addresses alone, including real look-alike providers", () => {
    for (const email of [
      "jamie@gmail.com",
      "jamie@mail.com",
      "jamie@email.com",
      "jamie@ymail.com",
      "jamie@me.com",
      "jamie@bakery.co",
      "jamie@riveradesign.studio",
      "jamie@example.com",
    ]) {
      expect(suggestEmail(email), email).toBeNull();
    }
  });

  it("has nothing to say about something that isn't an address", () => {
    for (const value of ["", "jamie", "@gmail.com", "jamie@", "jamie@@gmial.com", "ja mie@gmial.com"]) {
      expect(suggestEmail(value), value).toBeNull();
    }
  });
});
