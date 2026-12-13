import { StarIcon } from "@/components/icons";
import { RATINGS } from "@/lib/reviews";

/** A row of five stars showing a rating, read out as "4 out of 5 stars". */
export function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={`inline-flex gap-0.5 ${className}`}>
      {RATINGS.map((n) => (
        <StarIcon key={n} filled={n <= rating} className={n <= rating ? "" : "opacity-35"} />
      ))}
    </span>
  );
}
