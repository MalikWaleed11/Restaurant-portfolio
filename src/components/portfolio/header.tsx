import Link from "next/link";
import { RollText } from "@/components/roll-text";
import { me, portfolioNav } from "@/data/portfolio";
import { ModeToggle } from "./mode-toggle";

/**
 * The mark beside my name: the site's icon (src/app/icon.svg), an "M" in one
 * stroke with an ember dot, drawn in the page's colours so it turns over
 * with dark mode.
 */
export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 64" className="size-9 shrink-0">
      <rect width="64" height="64" rx="16" className="fill-cream" />
      <path
        d="M13 45V19l15 17 15-17v26"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-ink"
      />
      <circle cx="52" cy="45" r="4.5" className="fill-ember" />
    </svg>
  );
}

/**
 * The portfolio's header. On the homepage its links glide to the sections
 * (plain anchors, which the smooth scroller picks up); on other pages, like
 * the case studies, they lead back to them. "Start a project" goes to the
 * contact form: the page's own (the homepage and case studies end with one),
 * or the homepage's.
 */
export function PortfolioHeader({ onHome = true, formHere = true }: { onHome?: boolean; formHere?: boolean }) {
  const NavLink = onHome ? "a" : Link;
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/80 backdrop-blur-md pointer-coarse:bg-ink/95 pointer-coarse:backdrop-blur-none">
      <div data-intro className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20 lg:px-10">
        <NavLink
          href={onHome ? "#top" : "/"}
          className="flex items-center gap-3"
          aria-label={onHome ? `${me.name} — back to top` : `${me.name} — home`}
        >
          <Mark />
          <span className="hidden flex-col leading-tight min-[380px]:flex">
            <span className="font-medium tracking-tight">{me.name}</span>
            <span className="label text-[0.5625rem] text-stone">{me.role}</span>
          </span>
        </NavLink>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-8 text-sm font-medium text-cream/80 xl:gap-10">
            {portfolioNav.map((link) => (
              <li key={link.href}>
                <NavLink href={onHome ? link.href : `/${link.href}`} className="block py-1">
                  <RollText>{link.label}</RollText>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <ModeToggle />
          {formHere ? (
            <a href="#contact-form" className="btn btn-primary shrink-0 px-5 py-2.5 whitespace-nowrap">
              Start a project
            </a>
          ) : (
            <Link href="/#contact-form" className="btn btn-primary shrink-0 px-5 py-2.5 whitespace-nowrap">
              Start a project
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
