import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ModerationPanel } from "@/components/portfolio/moderate-review";
import { me } from "@/data/portfolio";
import { hashToken } from "@/lib/review-tokens";
import { findReview, reviewsEnabled, type ReviewForModeration } from "@/lib/reviews-db";

// Only I get links to this page, in the email each new review sends me.
export const metadata: Metadata = {
  title: "Review a review",
  robots: { index: false, follow: false },
};

export default function ModeratePage({ searchParams }: PageProps<"/reviews/moderate">) {
  return (
    <main
      id="main"
      className="grid min-h-svh place-items-center bg-[radial-gradient(ellipse_at_top,rgb(232_135_58/0.12),transparent_60%)] px-6 py-20"
    >
      <div className="w-full max-w-xl">
        <Link href="/" className="block text-center font-display text-xl tracking-tight">
          {me.name}
          <span className="text-ember">.</span>
        </Link>
        <Suspense fallback={<p className="mt-16 text-center text-stone">Loading the review…</p>}>
          <Moderation searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

async function Moderation({ searchParams }: Pick<PageProps<"/reviews/moderate">, "searchParams">) {
  const params = await searchParams;
  const id = first(params.id);
  const token = first(params.token);

  let review: ReviewForModeration | null = null;
  let problem = "This review was already deleted, or the link is incomplete.";
  if (!reviewsEnabled()) {
    problem = "No database is connected to the site, so there are no reviews to show.";
  } else if (id && token) {
    try {
      review = await findReview(id, hashToken(token));
    } catch (error) {
      console.error(`Reviews: couldn't load a review (${error instanceof Error ? error.message : error}).`);
      problem = "The review couldn't be loaded. Please try again in a minute.";
    }
  }

  return <ModerationPanel review={review} token={token} problem={problem} />;
}
