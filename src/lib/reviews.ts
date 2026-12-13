import { isValidEmail } from "@/lib/email";

/*
 * Client reviews on the portfolio homepage. Anyone can leave one, but it only
 * goes on the site once I've read it and pressed "Publish" in the email it
 * sends me. This file is the checking and wording; the database is in
 * reviews-db.ts.
 */

export const NAME_MAX = 80;
export const ROLE_MAX = 80;
export const REVIEW_MIN = 20;
export const REVIEW_MAX = 800;
export const RATINGS = [1, 2, 3, 4, 5] as const;

/** What the form sends. The rating is a string until it's checked. */
export type ReviewInput = { name: string; role: string; email: string; rating: string; review: string };
export type ReviewErrors = Partial<Record<keyof ReviewInput, string>>;

/** A review that passed the checks, tidied up. */
export type NewReview = { name: string; role: string; email: string; rating: number; review: string };

/** A review as the homepage shows it. The email is never part of it. */
export type PublishedReview = {
  id: string;
  name: string;
  role: string;
  rating: number;
  review: string;
  /** ISO date. */
  publishedAt: string;
};

export function readReviewForm(formData: FormData): ReviewInput {
  const text = (key: string) => String(formData.get(key) ?? "");
  return {
    name: text("name"),
    role: text("role"),
    email: text("email"),
    rating: text("rating"),
    review: text("review"),
  };
}

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

export function validateReview(
  input: ReviewInput,
): { ok: true; data: NewReview } | { ok: false; errors: ReviewErrors } {
  const name = oneLine(input.name);
  const role = oneLine(input.role);
  const email = input.email.trim().toLowerCase();
  const rating = Number(input.rating);
  // Keep paragraph breaks, but no more than one blank line in a row.
  const review = input.review
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  const errors: ReviewErrors = {};

  if (name === "") errors.name = "Please add your name.";
  else if (name.length > NAME_MAX) errors.name = "That name is too long.";

  if (role.length > ROLE_MAX) errors.role = `Please keep this under ${ROLE_MAX} characters.`;

  if (email === "") errors.email = "Please add your email. It isn't shown on the site.";
  else if (!isValidEmail(email)) errors.email = "That doesn't look like an email address.";

  if (input.rating === "") errors.rating = "Please pick a star rating.";
  else if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = "Please pick from 1 to 5 stars.";

  if (review === "") errors.review = "Please write a few words about working with me.";
  else if (review.length < REVIEW_MIN) errors.review = "Tell people a little more: a sentence or two is perfect.";
  else if (review.length > REVIEW_MAX) {
    errors.review = `That's a bit long. Please keep it under ${REVIEW_MAX} characters.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { name, role, email, rating, review } };
}

/** "★★★★☆" for 4. */
export const starText = (rating: number) => "★".repeat(rating) + "☆".repeat(5 - rating);

export const ratingWords: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Great",
  5: "Excellent",
};

/** The average to one decimal, and how many reviews it's from. */
export function summarize(reviews: Pick<PublishedReview, "rating">[]) {
  const count = reviews.length;
  if (count === 0) return { count, average: 0 };
  const total = reviews.reduce((sum, r) => sum + r.rating, 0);
  return { count, average: Math.round((total / count) * 10) / 10 };
}

/** "December 2026". Fixed to UTC, so it reads the same wherever it renders. */
export const reviewDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/**
 * The email that tells me a review is waiting. Everything the visitor typed is
 * escaped in the HTML version. The button opens a page on the site where I
 * publish or delete it; the link alone changes nothing, so an email scanner
 * opening it can't publish anything.
 */
export function composeReviewEmail(review: NewReview, moderateUrl: string) {
  const who = review.role ? `${review.name}, ${review.role}` : review.name;
  const subject = `New ${review.rating}-star review from ${review.name}`;
  const text = [
    `${who} <${review.email}> left a review on your portfolio.`,
    "",
    `${starText(review.rating)} (${review.rating} out of 5)`,
    "",
    review.review,
    "",
    "It isn't on your site yet. To publish or delete it, open:",
    moderateUrl,
  ].join("\n");
  const html = `<div style="font-family:system-ui,sans-serif;font-size:16px;line-height:1.5;color:#171411">
  <p style="margin:0 0 12px"><strong>${escapeHtml(who)}</strong> (${escapeHtml(review.email)}) left a review on your portfolio.</p>
  <p style="margin:0 0 16px;font-size:22px;letter-spacing:2px;color:#c4651f" aria-label="${review.rating} out of 5 stars">${starText(review.rating)}</p>
  <p style="margin:0 0 20px;padding:16px;border-left:3px solid #e8873a;background:#f4ecdd;white-space:pre-wrap">${escapeHtml(review.review)}</p>
  <p style="margin:0 0 20px">It isn't on your site yet.</p>
  <p style="margin:0 0 20px"><a href="${escapeHtml(moderateUrl)}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#e8873a;color:#171411;font-weight:600;text-decoration:none">Publish or delete this review</a></p>
  <p style="margin:0;color:#6b6257;font-size:14px">Only you have this link, so keep this email to yourself.</p>
</div>`;
  return { subject, text, html };
}
