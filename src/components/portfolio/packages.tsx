import { CheckIcon } from "@/components/icons";
import { AskAboutPackage } from "@/components/portfolio/ask-about-package";
import { SectionHeading } from "@/components/ui";
import { packages } from "@/data/portfolio";

export function Packages() {
  return (
    <section id="packages" aria-labelledby="packages-title" className="border-t border-line py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          id="packages-title"
          eyebrow="Packages"
          title={
            <>
              Pick a starting <em className="text-ember">point.</em>
            </>
          }
        >
          Every site is designed from scratch, so these are starting points, not
          templates. Tell me which is closest and I&apos;ll send a quote that fits.
        </SectionHeading>

        <ul className="mt-16 grid gap-6 lg:grid-cols-3">
          {packages.map((pkg, i) => {
            const featured = "featured" in pkg && pkg.featured;
            return (
              <li
                key={pkg.name}
                data-skew
                data-spotlight
                className={`reveal relative flex flex-col rounded-[2rem] border p-8 transition-colors duration-500 sm:p-10 ${
                  featured ? "border-ember/60 bg-ember/[0.06]" : "border-line bg-coal"
                }`}
              >
                {featured && (
                  <p className="absolute -top-3.5 left-8 rounded-full bg-ember px-3 py-1 text-xs font-semibold text-ink sm:left-10">
                    Great for local businesses
                  </p>
                )}
                <p className="font-display text-lg text-ember tabular-nums" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 font-display text-4xl">{pkg.name}</h3>
                <p className="mt-3 text-lg leading-snug text-pretty text-cream/90">{pkg.tagline}</p>
                <p className="mt-3 text-sm text-pretty text-stone">
                  <span className="font-semibold text-cream/80">Best for:</span> {pkg.bestFor}
                </p>
                <ul className="mt-8 space-y-3 border-t border-line pt-8">
                  {pkg.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-cream/85">
                      <CheckIcon className="mt-1 shrink-0 text-thyme" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto pt-10">
                  <AskAboutPackage name={pkg.name} featured={featured} />
                </div>
              </li>
            );
          })}
        </ul>

        <p className="reveal mt-10 text-center text-pretty text-stone">
          Not sure which fits?{" "}
          <a href="#contact-form" className="text-cream underline decoration-ember underline-offset-4 hover:text-ember">
            Tell me about your business
          </a>{" "}
          and I&apos;ll suggest one.
        </p>
      </div>
    </section>
  );
}
