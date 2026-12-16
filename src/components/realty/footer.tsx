import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import { RealtyLogo } from "@/components/realty/ui";
import { agency, AREA_ORDER, areas, realtyNav } from "@/data/realty";
import { copyright, me } from "@/data/portfolio";

const phoneHref = `tel:${agency.phone.replace(/\D/g, "")}`;

export function RealtyFooter() {
  return (
    <footer className="overflow-hidden border-t border-line bg-coal pt-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <RealtyLogo />
            <p className="mt-5 max-w-xs text-pretty text-stone">
              A small, independent real estate agency in {agency.address.city},
              since {agency.founded}.
            </p>
            <a href="#contact" className="btn btn-primary mt-6">
              Book a viewing
            </a>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow">Explore</p>
            <ul className="mt-4 space-y-3 text-cream/80">
              {realtyNav.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-ember">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Neighborhoods</p>
            <ul className="mt-4 space-y-3 text-cream/80">
              {AREA_ORDER.map((id) => (
                <li key={id}>{areas[id].name}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">Get in touch</p>
            <ul className="mt-4 space-y-3 text-cream/80">
              <li>
                <a href={phoneHref} className="hover:text-ember">
                  {agency.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${agency.email}`} className="break-all hover:text-ember">
                  {agency.email}
                </a>
              </li>
              <li className="text-stone">
                {agency.address.street}, {agency.address.city}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-8 text-sm text-stone md:flex-row md:items-center md:justify-between">
          <p className="max-w-2xl">
            {copyright}. {agency.name} is a fictional agency, designed and
            built as a portfolio project. Its homes, agents and clients are made up; the
            neighborhoods are real. Photography from Unsplash, animation by
            GSAP.{" "}
            <a href="/third-party-notices.txt" className="underline underline-offset-4 hover:text-cream">
              Credits
            </a>
          </p>
          <Link href="/" className="inline-flex shrink-0 items-center gap-2 transition hover:text-cream">
            Built by {me.name}: see more work
            <ArrowRightIcon />
          </Link>
        </div>
      </div>

      {/* A big sign-off. Decorative, so screen readers skip it. */}
      <p
        aria-hidden="true"
        data-wordmark
        className="mt-10 -mb-[1.5vw] text-center font-display text-[14.6vw] leading-[0.85] tracking-tight whitespace-nowrap text-ember/[0.09] select-none"
      >
        Marlow <em>&amp;</em> Reed
      </p>
    </footer>
  );
}
