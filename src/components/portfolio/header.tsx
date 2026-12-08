import { hireHref, me, portfolioNav } from "@/data/portfolio";

export function PortfolioHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-ink/70 backdrop-blur-md">
      <div data-intro className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:h-20 lg:px-10">
        <a href="#top" className="font-display text-xl tracking-tight" aria-label={`${me.name} — back to top`}>
          {me.name}
          <span className="text-ember">.</span>
        </a>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-8 text-sm text-stone">
            {portfolioNav.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="transition hover:text-cream">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a href={hireHref} className="btn btn-primary px-5 py-2.5">
          Hire me
        </a>
      </div>
    </header>
  );
}
