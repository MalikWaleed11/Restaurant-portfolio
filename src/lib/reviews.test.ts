import { describe, expect, it } from "vitest";
import {
  composeReviewEmail,
  NAME_MAX,
  readReviewForm,
  REVIEW_MAX,
  reviewDate,
  ROLE_MAX,
  starText,
  summarize,
  validateReview,
} from "@/lib/reviews";
import { fingerprintReview, hashToken } from "@/lib/review-tokens";

const good = {
  name: "Jamie Rivera",
  role: "Owner, Bloom Bakery",
  email: "jamie@example.com",
  rating: "5",
  review: "Malik built our bakery site in two weeks and orders doubled.",
};

describe("validateReview", () => {
  it("accepts a normal review and tidies it", () => {
    const result = validateReview({
      name: "  Jamie \n Rivera ",
      role: "  Owner,   Bloom Bakery ",
      email: " Jamie@Example.com ",
      rating: "4",
      review: "  Great work.  \r\n\r\n\r\n\r\nWould hire again for sure!  ",
    });
    expect(result).toEqual({
      ok: true,
      data: {
        name: "Jamie Rivera",
        role: "Owner, Bloom Bakery",
        email: "jamie@example.com",
        rating: 4,
        review: "Great work.\n\nWould hire again for sure!",
      },
    });
  });

  it("lets the business or role be left out", () => {
    const result = validateReview({ ...good, role: "   " });
    expect(result.ok && result.data.role).toBe("");
  });

  it("asks for every required field", () => {
    const result = validateReview({ name: "", role: "", email: "", rating: "", review: "" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["email", "name", "rating", "review"]);
  });

  it.each(["0", "6", "4.5", "five", "-1"])("rejects a rating of %s", (rating) => {
    const result = validateReview({ ...good, rating });
    expect(!result.ok && result.errors.rating).toBe("Please pick from 1 to 5 stars.");
  });

  it("rejects a bad email, a too-short review and over-long fields", () => {
    const result = validateReview({
      name: "x".repeat(NAME_MAX + 1),
      role: "x".repeat(ROLE_MAX + 1),
      email: "jamie@",
      rating: "5",
      review: "Nice.",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual({
      name: "That name is too long.",
      role: `Please keep this under ${ROLE_MAX} characters.`,
      email: "That doesn't look like an email address.",
      review: "Tell people a little more: a sentence or two is perfect.",
    });
  });

  it("rejects a review over the limit", () => {
    const result = validateReview({ ...good, review: "a".repeat(REVIEW_MAX + 1) });
    expect(!result.ok && result.errors.review).toMatch(/too long|a bit long/);
  });
});

describe("readReviewForm", () => {
  it("reads every field, with missing ones as empty strings", () => {
    const data = new FormData();
    data.set("name", "Jamie");
    data.set("rating", "3");
    expect(readReviewForm(data)).toEqual({ name: "Jamie", role: "", email: "", rating: "3", review: "" });
  });
});

describe("summarize", () => {
  it("averages to one decimal", () => {
    expect(summarize([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toEqual({ count: 3, average: 4.3 });
  });

  it("is zero with no reviews", () => {
    expect(summarize([])).toEqual({ count: 0, average: 0 });
  });
});

describe("helpers", () => {
  it("draws stars", () => {
    expect(starText(4)).toBe("★★★★☆");
    expect(starText(1)).toBe("★☆☆☆☆");
  });

  it("hashes tokens and fingerprints reviews the same way every time", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
    expect(hashToken("abc")).not.toBe(hashToken("abd"));
    expect(hashToken("abc")).toMatch(/^[0-9a-f]{64}$/);
    const data = { name: "A", role: "", email: "a@b.co", rating: 5, review: "Lovely work overall here." };
    expect(fingerprintReview(data)).toBe(fingerprintReview({ ...data, name: "B", rating: 3 }));
    expect(fingerprintReview(data)).not.toBe(fingerprintReview({ ...data, review: "Different words here." }));
  });

  it("formats the date as month and year", () => {
    expect(reviewDate("2026-12-13T10:00:00.000Z")).toBe("December 2026");
    // Late on the last day of a month in UTC stays in that month.
    expect(reviewDate("2026-11-30T23:30:00.000Z")).toBe("November 2026");
  });
});

describe("composeReviewEmail", () => {
  const review = {
    name: "Jamie <b>Rivera</b>",
    role: "Owner, Bloom & Co",
    email: "jamie@example.com",
    rating: 4,
    review: "Great <script>alert(1)</script> work.",
  };
  const url = "https://example.com/reviews/moderate?id=1&token=abc";

  it("escapes everything the visitor typed in the HTML", () => {
    const { html } = composeReviewEmail(review, url);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<b>Rivera</b>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("Bloom &amp; Co");
    expect(html).toContain('href="https://example.com/reviews/moderate?id=1&amp;token=abc"');
  });

  it("puts the rating in the subject and the link in the plain text", () => {
    const { subject, text } = composeReviewEmail(review, url);
    expect(subject).toBe("New 4-star review from Jamie <b>Rivera</b>");
    expect(text).toContain("★★★★☆ (4 out of 5)");
    expect(text).toContain(url);
  });
});
