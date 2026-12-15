import { describe, expect, it } from "vitest";
import { siteUrl } from "@/lib/site-url";
import sitemap from "./sitemap";

describe("sitemap", () => {
  const urls = sitemap().map((entry) => entry.url);

  it("lists the homepage, every project, every case study and the privacy policy", () => {
    expect(urls[0]).toBe(siteUrl);
    expect(urls).toContain(`${siteUrl}/work/volt`);
    expect(urls).toContain(`${siteUrl}/case-studies/marlow-reed`);
    expect(urls).toContain(`${siteUrl}/privacy`);
  });

  it("lists each page once", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });
});
