import Link from "next/link";
import { me } from "@/data/portfolio";

/**
 * A small badge on project pages that leads back to the portfolio. It fades in
 * with the hero intro, so only its colours may use a CSS transition: one on
 * opacity would fight GSAP's.
 */
export function MadeBy() {
  return (
    <Link
      href="/"
      data-intro
      className="group fixed bottom-4 left-4 z-40 inline-flex items-center gap-2.5 rounded-full border border-line bg-ink/85 py-1.5 pr-4 pl-1.5 text-xs font-medium text-cream shadow-lg shadow-black/40 backdrop-blur-md transition-colors hover:border-ember/60 sm:bottom-6 sm:left-6 sm:text-sm"
    >
      <span
        aria-hidden="true"
        className="grid size-7 place-items-center rounded-full bg-ember font-display text-base text-ink transition group-hover:bg-cream"
      >
        M
      </span>
      Made by {me.name}
    </Link>
  );
}
