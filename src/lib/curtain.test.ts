import { describe, expect, it } from "vitest";
import { curtainFor, pageChange } from "./curtain";

const here = "https://example.test/work/volt";

describe("pageChange", () => {
  it("returns where a link to another page leads", () => {
    expect(pageChange("/", here)).toBe("/");
    expect(pageChange("https://example.test/case-studies/volt?x=1#top", here)).toBe("/case-studies/volt?x=1#top");
    expect(pageChange("/#work", here)).toBe("/#work");
  });

  it("leaves links to the same page alone", () => {
    expect(pageChange("#plans", here)).toBeNull();
    expect(pageChange("/work/volt?plan=pro", here)).toBeNull();
  });

  it("leaves other sites, files and the API alone", () => {
    expect(pageChange("https://github.com/malikwaleed11", here)).toBeNull();
    expect(pageChange("mailto:someone@example.test", here)).toBeNull();
    expect(pageChange("/menu.pdf", here)).toBeNull();
    expect(pageChange("/api/contact-status", here)).toBeNull();
  });
});

describe("curtainFor", () => {
  it("shows each project in its own colours", () => {
    expect(curtainFor("/work/volt")).toMatchObject({ title: "VOLT Strength Club", accent: "#c6f432" });
    expect(curtainFor("/work/marlow-reed/")).toMatchObject({ title: "Marlow & Reed", paper: "#f6f2ec" });
    expect(curtainFor("/work/cinder-sorrel").eyebrow).toBe("Restaurant website");
  });

  it("labels case studies, and falls back to the portfolio", () => {
    expect(curtainFor("/case-studies/volt")).toMatchObject({ eyebrow: "Case study", title: "VOLT Strength Club" });
    expect(curtainFor("/")).toMatchObject({ title: "Malik Waleed" });
    expect(curtainFor("/somewhere-else").title).toBe("Malik Waleed");
  });

  it("names the privacy policy", () => {
    expect(curtainFor("/privacy")).toMatchObject({ eyebrow: "Malik Waleed", title: "Privacy policy", paper: "#0f0d0b" });
  });
});
