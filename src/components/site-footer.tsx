import { GithubIcon } from "@/components/icons";
import { NewsletterForm } from "@/components/newsletter-form";
import { Logo } from "@/components/ui";
import { copyright } from "@/data/portfolio";
import { navLinks, site } from "@/data/site";

export function SiteFooter() {
  return (
    <footer className="overflow-hidden border-t border-line">
      <div className="mx-auto max-w-7xl px-6 pt-16 lg:px-10">
        <section
          aria-labelledby="newsletter-title"
          className="grid gap-8 border-b border-line pb-14 lg:grid-cols-2 lg:items-end lg:gap-16"
        >
          <div className="reveal">
            <p className="eyebrow">Seasonal letters</p>
            <h2
              id="newsletter-title"
              className="mt-4 font-display text-3xl text-balance sm:text-4xl"
            >
              Hear about new menus first
            </h2>
            <p className="mt-3 max-w-md leading-relaxed text-stone">
              A short email four times a year: what&apos;s coming off the fire,
              winemaker dinners and the odd recipe. No spam, ever.
            </p>
          </div>
          <div className="reveal">
            <NewsletterForm />
          </div>
        </section>

        <div className="mt-14 flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 leading-relaxed text-stone">
              Wood-fired cooking, natural wine and a warm welcome — in{" "}
              {site.address.city} since {site.founded}.
            </p>
            <a href="#reserve" className="btn btn-primary mt-6">
              Book a table
            </a>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow">Explore</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-12 gap-y-3 text-cream/80">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition hover:text-ember">
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="#reserve" className="transition hover:text-ember">
                  Reservations
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Say hello</p>
            <ul className="mt-4 space-y-3 text-cream/80">
              <li>
                <a href={`tel:${site.phone.replace(/\D/g, "")}`} className="hover:text-ember">
                  {site.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="hover:text-ember">
                  {site.email}
                </a>
              </li>
              <li className="text-stone">
                {site.address.street}, {site.address.city}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-8 text-sm text-stone md:flex-row md:items-center md:justify-between">
          <p>
            {copyright}. {site.name} is a fictional restaurant, designed and
            built as a portfolio project. Photography from Unsplash, animation
            by GSAP.{" "}
            <a href="/third-party-notices.txt" className="underline underline-offset-4 hover:text-cream">
              Credits
            </a>
          </p>
          <a
            href={site.author.repo}
            className="inline-flex items-center gap-2 transition hover:text-cream"
          >
            <GithubIcon className="text-lg" />
            Built by {site.author.handle} — view the source
          </a>
        </div>
      </div>

      {/* A big, quiet sign-off. Decorative, so screen readers skip it. */}
      <p
        aria-hidden="true"
        data-wordmark
        className="mt-10 -mb-[2.8vw] text-center font-display text-[16vw] leading-none tracking-tight whitespace-nowrap text-cream/[0.07] select-none"
      >
        {site.name}
      </p>
    </footer>
  );
}
