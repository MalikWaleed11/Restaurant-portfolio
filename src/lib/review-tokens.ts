import { createHash } from "node:crypto";
import type { NewReview } from "@/lib/reviews";

/*
 * Server-only helpers for reviews, kept apart from reviews.ts so the review
 * form doesn't pull Node's crypto module into the browser.
 */

/** The approval link holds a random token; the database keeps only its hash. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** The same review sent twice (a double click, a retry) is stored once. */
export const fingerprintReview = ({ email, review }: NewReview) =>
  createHash("sha256").update(`${email}\n${review}`).digest("hex").slice(0, 32);
