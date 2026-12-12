import Image from "next/image";
import { AreaSearchButton } from "@/components/realty/area-search-button";
import { RealtyHeading } from "@/components/realty/ui";
import { AREA_ORDER, areas, listings } from "@/data/realty";
import { areaSummary, plural, shortPrice } from "@/lib/listings";

export function Neighborhoods() {
  return (
    <section id="neighborhoods" aria-labelledby="neighborhoods-title" className="border-y border-line bg-coal py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RealtyHeading
          id="neighborhoods-title"
          eyebrow="Neighborhoods"
          scrub
          title={
            <>
              Four places we know <em className="text-ember">by heart.</em>
            </>
          }
        >
          We only sell where we live and work, so we can tell you which street
          gets the afternoon sun and where the good tacos are.
        </RealtyHeading>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2">
          {AREA_ORDER.map((id, i) => {
            const area = areas[id];
            const { count, from } = areaSummary(listings, id);
            return (
              <li key={id} className={`reveal ${i % 2 === 1 ? "sm:translate-y-12" : ""}`}>
                <article data-spotlight className="group overflow-hidden rounded-3xl border border-line bg-white transition-colors duration-500">
                  <div data-clip className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={area.photo.src}
                      alt={area.photo.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 1280px) 600px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 sm:p-8">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-display text-4xl tracking-tight">{area.name}</h3>
                      {from !== null && (
                        <p className="shrink-0 text-sm text-stone">
                          From <strong className="text-cream">{shortPrice(from)}</strong>
                        </p>
                      )}
                    </div>
                    <p className="mt-2 text-pretty text-stone">{area.blurb}</p>
                    <ul className="mt-4 flex flex-wrap gap-2" aria-label="Known for">
                      {area.tags.map((tag) => (
                        <li key={tag} className="rounded-full bg-coal px-3 py-1 text-xs font-semibold">
                          {tag}
                        </li>
                      ))}
                    </ul>
                    <AreaSearchButton area={id} label={`See ${plural(count, "home")} in ${area.name}`} />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
