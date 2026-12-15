import Link from "next/link";
import { me, portfolioNav } from "@/data/portfolio";
import { ModeToggle } from "./mode-toggle";

/** The mark beside my name: a pixel "M" in a dark square. */
export function Mark() {
  // Five by five, like the pixel drawings by each section.
  const pixels = ["#...#", "##.##", "#.#.#", "#...#", "#...#"];
  return (
    <svg aria-hidden="true" viewBox="0 0 9 9" shapeRendering="crispEdges" className="size-9 shrink-0">
      <rect width="9" height="9" rx="1.6" className="fill-cream" />
      {pixels.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "#" ? <rect key={`${x}-${y}`} x={2 + x} y={2 + y} width={1} height={1} className="fill-ink" /> : null,
        ),
      )}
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
          <ul className="flex gap-7 text-sm text-cream/75 xl:gap-9">
            {portfolioNav.map((link, i) => (
              <li key={link.href}>
                <NavLink
                  href={onHome ? link.href : `/${link.href}`}
                  className="group inline-flex items-baseline gap-1.5 py-1 transition-colors hover:text-cream"
                >
                  {link.label}
                  <span className="label text-[0.625rem] tracking-normal text-stone/70 transition-colors group-hover:text-ember">
                    ({String(i + 1).padStart(2, "0")})
                  </span>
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
