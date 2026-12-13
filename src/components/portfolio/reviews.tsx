import { QuoteIcon } from "@/components/icons";
import { ReviewForm } from "@/components/portfolio/review-form";
import { Stars } from "@/components/portfolio/stars";
import { SectionHeading } from "@/components/ui";
import { reviewDate, summarize } from "@/lib/reviews";
import { getPublishedReviews } from "@/lib/reviews-db";

/**
 * Reviews from clients. Only reviews I've published show here; until there
 * are some, the section just invites the first one.
 */
export async function Reviews() {
  const reviews = await getPublishedReviews();
  const { count, average } = summarize(reviews);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="border-t border-line py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {count === 0 ? (
          <SectionHeading
            id="reviews-title"
            eyebrow="Reviews"
            title={
              <>
                Happy with your site? <em className="text-ember">Say so.</em>
              </>
            }
          >
            If I&apos;ve built a website for you, a short review helps other
            business owners decide. It goes live once I&apos;ve read it.
          </SectionHeading>
        ) : (
          <>
            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <SectionHeading
                id="reviews-title"
                eyebrow="Reviews"
                title={
                  <>
                    What clients <em className="text-ember">say.</em>
                  </>
                }
              >
                From the business owners I&apos;ve built websites for.
              </SectionHeading>
              <div className="reveal flex items-center gap-5">
                <p className="font-display text-7xl leading-none tabular-nums">{average.toFixed(1)}</p>
                <div>
                  <Stars rating={Math.round(average)} className="text-2xl text-ember" />
                  <p className="mt-1 text-sm text-stone">
                    from {count} {count === 1 ? "review" : "reviews"}
                  </p>
                </div>
              </div>
            </div>

            <ul className="mt-16 gap-5 sm:columns-2 lg:columns-3">
              {reviews.map((r) => (
                <li
                  key={r.id}
                  data-spotlight
                  className="reveal mb-5 break-inside-avoid rounded-[1.75rem] border border-line bg-coal p-7 transition-colors duration-500"
                >
                  <figure>
                    <div className="flex items-center justify-between gap-4">
                      <Stars rating={r.rating} className="text-lg text-ember" />
                      <QuoteIcon aria-hidden="true" className="text-3xl text-ember/40" />
                    </div>
                    <blockquote className="mt-5 text-lg leading-relaxed text-pretty whitespace-pre-line text-cream">
                      {r.review}
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                      <span
                        aria-hidden="true"
                        className="grid size-10 shrink-0 place-items-center rounded-full bg-ember font-display text-lg text-ink uppercase"
                      >
                        {r.name.charAt(0)}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-semibold">{r.name}</span>
                        <span className="block text-sm text-pretty text-stone">
                          {r.role ? `${r.role} · ` : ""}
                          {reviewDate(r.publishedAt)}
                        </span>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </>
        )}

        <ReviewForm first={count === 0} />
      </div>
    </section>
  );
}
