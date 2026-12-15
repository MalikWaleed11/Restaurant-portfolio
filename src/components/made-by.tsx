import Link from "next/link";
import { me } from "@/data/portfolio";

/**
 * A small badge on project pages that leads back to the portfolio. It fades in
 * last in the hero intro (a CSS animation; see globals.css).
 */
export function MadeBy() {
  return (
    <Link
      href="/"
      data-intro="5"
      className="group fixed bottom-4 left-4 z-40 inline-flex items-center gap-2.5 rounded-full border border-line bg-ink/85 py-1.5 pr-4 pl-1.5 text-xs font-medium text-cream shadow-lg shadow-black/40 backdrop-blur-md transition-colors pointer-coarse:bg-ink/95 pointer-coarse:backdrop-blur-none hover:border-ember/60 sm:bottom-6 sm:left-6 sm:text-sm"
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
