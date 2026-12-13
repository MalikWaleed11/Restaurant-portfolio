"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { moderateReview, type ModerationState } from "@/app/review-actions";
import { CheckIcon } from "@/components/icons";
import { Stars } from "@/components/portfolio/stars";
import { reviewDate } from "@/lib/reviews";
import type { ReviewForModeration } from "@/lib/reviews-db";

const initialState: ModerationState = { status: "idle" };

/**
 * The page an approval email links to: the review, with Publish and Delete.
 * Publishing or deleting refreshes the page's data, so the result lives here,
 * where it survives that refresh (after a delete, the review is gone).
 */
export function ModerationPanel({
  review,
  token,
  problem,
}: {
  review: ReviewForModeration | null;
  token: string;
  problem: string;
}) {
  const [state, formAction, pending] = useActionState(moderateReview, initialState);
  // Deleting can't be undone, so it takes a second tap.
  const [confirming, setConfirming] = useState(false);

  if (state.status === "published" || state.status === "deleted") {
    return (
      <div role="status" className="mt-16 flex flex-col items-center text-center">
        <span className="grid size-14 place-items-center rounded-full bg-ember/15 text-2xl text-ember">
          <CheckIcon />
        </span>
        <h1 className="mt-5 font-display text-3xl">
          {state.status === "published" ? "Published." : "Deleted."}
        </h1>
        <p className="mt-2 text-stone">
          {state.status === "published" ? "It's on your homepage now." : "It won't appear on your site."}
        </p>
        <Link href="/#reviews" className="btn btn-primary mt-8">
          See your reviews
        </Link>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="mt-16 text-center">
        <h1 className="font-display text-3xl">Review not found</h1>
        <p className="mt-3 text-pretty text-stone">{problem}</p>
        <Link href="/" className="btn btn-ghost mt-8">
          Back to the homepage
        </Link>
      </div>
    );
  }

  const published = review.status === "published";
  return (
    <div className="mt-14">
      <p className="text-center text-sm font-medium text-stone">
        {published ? "This review is on your site." : "This review is waiting for you. It isn't on your site yet."}
      </p>
      <h1 className="sr-only">Review from {review.name}</h1>
      <figure className="mt-6 rounded-[1.75rem] border border-line bg-coal p-7 sm:p-9">
        <Stars rating={review.rating} className="text-2xl text-ember" />
        <blockquote className="mt-5 text-lg leading-relaxed text-pretty whitespace-pre-line">{review.review}</blockquote>
        <figcaption className="mt-6 border-t border-line pt-5">
          <span className="block font-semibold">{review.name}</span>
          <span className="block text-sm text-stone">
            {review.role ? `${review.role} · ` : ""}
            {reviewDate(review.publishedAt)}
          </span>
          <a
            href={`mailto:${review.email}`}
            className="mt-2 block text-sm break-all text-stone underline underline-offset-4 hover:text-cream"
          >
            {review.email}
          </a>
        </figcaption>
      </figure>

      <form action={formAction} className="mt-10">
        <input type="hidden" name="id" value={review.id} />
        <input type="hidden" name="token" value={token} />
        {state.status === "error" && (
          <p role="alert" className="mb-6 rounded-xl border border-red-400/40 bg-red-400/10 px-4 py-3 text-sm text-red-200">
            {state.message}
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          {!published && (
            <button
              type="submit"
              name="decision"
              value="publish"
              disabled={pending}
              className="btn btn-primary px-7 py-3.5 text-base"
            >
              Publish on my site
            </button>
          )}
          {/* Separate keys, so the confirm button is a new element. Reusing the
              first one would let the tap that reveals it also submit the form. */}
          {confirming ? (
            <button
              key="confirm"
              type="submit"
              name="decision"
              value="delete"
              disabled={pending}
              className="btn border border-red-400/60 px-7 py-3.5 text-base text-red-200 hover:bg-red-400/10"
            >
              Tap again to delete for good
            </button>
          ) : (
            <button
              key="ask"
              type="button"
              onClick={() => setConfirming(true)}
              className="btn btn-ghost px-7 py-3.5 text-base"
            >
              {published ? "Remove from my site" : "Delete"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
