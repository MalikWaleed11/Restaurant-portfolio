"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { Resend } from "resend";
import { me } from "@/data/portfolio";
import { describeContactSetup, findResendKey, inboxFor } from "@/lib/contact";
import { canReceiveMail } from "@/lib/mail-domain";
import { hashToken } from "@/lib/review-tokens";
import {
  composeReviewEmail,
  readReviewForm,
  validateReview,
  type ReviewErrors,
  type ReviewInput,
} from "@/lib/reviews";
import {
  deleteReview,
  forgetReview,
  publishReview,
  REVIEWS_TAG,
  reviewsEnabled,
  saveReview,
} from "@/lib/reviews-db";
import { siteUrl } from "@/lib/site-url";

export type ReviewState =
  | { status: "idle" }
  | { status: "error"; message: string; errors: ReviewErrors; values: ReviewInput }
  | { status: "success"; name: string };

/**
 * Handles the "Leave a review" form: checks the review, stores it as waiting
 * for approval, and emails me a link to publish or delete it. Nothing shows
 * on the site until I publish it.
 */
export async function submitReview(_previous: ReviewState, formData: FormData): Promise<ReviewState> {
  // Honeypot: real people never see or fill this field, bots usually do.
  if (String(formData.get("website") ?? "") !== "") {
    return { status: "idle" };
  }

  const values = readReviewForm(formData);
  const result = validateReview(values);
  const checkFields = "Please check the highlighted fields and try again.";
  if (!result.ok) {
    return { status: "error", message: checkFields, errors: result.errors, values };
  }

  // An address whose domain can't take email is a typo or made up.
  const domain = result.data.email.slice(result.data.email.lastIndexOf("@") + 1);
  if (!(await canReceiveMail(domain))) {
    return {
      status: "error",
      message: checkFields,
      errors: { email: `Email can't be delivered to “${domain}”. Please check for a typo.` },
      values,
    };
  }

  const failed = (message = `Sorry, your review couldn't be sent. Please try again later, or email it to me at ${me.email}.`): ReviewState => ({
    status: "error",
    message,
    errors: {},
    values,
  });

  if (!reviewsEnabled()) {
    console.error("Reviews: no database is connected. Add one from the Vercel project's Storage tab (it sets DATABASE_URL).");
    return failed();
  }
  const apiKey = findResendKey(process.env);
  if (!apiKey) {
    console.error(`Reviews: the review wasn't sent. ${describeContactSetup(process.env).problems.join(" ")}`);
    return failed();
  }

  const token = randomBytes(32).toString("base64url");
  let saved;
  try {
    saved = await saveReview(result.data, hashToken(token));
  } catch (error) {
    console.error(`Reviews: couldn't save a review (${error instanceof Error ? error.message : error}).`);
    return failed();
  }

  const firstName = result.data.name.split(" ")[0];
  if (saved.kind === "duplicate") return { status: "success", name: firstName };
  if (saved.kind === "too-many-from-you") {
    return failed("You already have reviews waiting for me to read. Thanks! I'll get to them soon.");
  }
  if (saved.kind === "too-many") return failed();

  const moderateUrl = `${siteUrl}/reviews/moderate?id=${saved.id}&token=${token}`;
  const from = process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev";
  const { error } = await new Resend(apiKey).emails.send(
    {
      from: `Portfolio reviews <${from}>`,
      to: [inboxFor(process.env, me.email)],
      replyTo: result.data.email,
      ...composeReviewEmail(result.data, moderateUrl),
    },
    { idempotencyKey: `review/${saved.id}` },
  );

  if (error) {
    console.error(`Reviews: Resend didn't send the notification (${error.name}): ${error.message}`);
    // Without the email I'd never see it, so don't keep it.
    await forgetReview(saved.id).catch(() => {});
    return failed();
  }
  return { status: "success", name: firstName };
}

export type ModerationState =
  | { status: "idle" }
  | { status: "published" }
  | { status: "deleted" }
  | { status: "error"; message: string };

/** The Publish and Delete buttons on the page an approval email links to. */
export async function moderateReview(_previous: ModerationState, formData: FormData): Promise<ModerationState> {
  const id = String(formData.get("id") ?? "");
  const token = String(formData.get("token") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const gone = "This review was already deleted, or the link is incomplete.";

  try {
    if (decision === "publish") {
      if (!(await publishReview(id, hashToken(token)))) return { status: "error", message: gone };
      updateTag(REVIEWS_TAG);
      return { status: "published" };
    }
    if (decision === "delete") {
      if (!(await deleteReview(id, hashToken(token)))) return { status: "error", message: gone };
      updateTag(REVIEWS_TAG);
      return { status: "deleted" };
    }
  } catch (error) {
    console.error(`Reviews: couldn't ${decision} a review (${error instanceof Error ? error.message : error}).`);
    return { status: "error", message: "Something went wrong. Please try again in a minute." };
  }
  return { status: "error", message: gone };
}
