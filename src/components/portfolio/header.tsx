import Link from "next/link";
import { me, portfolioNav } from "@/data/portfolio";

/**
 * The portfolio's header. On the homepage its links glide to the sections
 * (plain anchors, which the smooth scroller picks up); on other pages, like
 * the case studies, they lead back to them. "Hire me" always goes to the
 * contact form, which every portfolio page ends with.
 */
export function PortfolioHeader({ onHome = true }: { onHome?: boolean }) {
  const NavLink = onHome ? "a" : Link;
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/70 backdrop-blur-md pointer-coarse:bg-ink/95 pointer-coarse:backdrop-blur-none">
      <div data-intro className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:h-20 lg:px-10">
        <NavLink
          href={onHome ? "#top" : "/"}
          className="font-display text-xl tracking-tight whitespace-nowrap"
          aria-label={onHome ? `${me.name} — back to top` : `${me.name} — home`}
        >
          {me.name}
          <span className="text-ember">.</span>
        </NavLink>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-4 text-sm text-stone lg:gap-8">
            {portfolioNav.map((link) => (
              <li key={link.href}>
                <NavLink
                  href={onHome ? link.href : `/${link.href}`}
                  className="relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-right after:scale-x-0 after:bg-ember after:transition-transform after:duration-500 after:ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-cream hover:after:origin-left hover:after:scale-x-100"
                >
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <a href="#contact-form" className="btn btn-primary shrink-0 px-5 py-2.5 whitespace-nowrap">
          Hire me
        </a>
      </div>
    </header>
  );
}
