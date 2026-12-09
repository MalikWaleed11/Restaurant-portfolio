import Image from "next/image";
import heroImage from "@/assets/realty/hero.jpg";
import { HeroSearch } from "@/components/realty/hero-search";
import { agents, agency } from "@/data/realty";
import { RisingWords } from "@/components/rising-words";

const homesSold = Object.values(agents).reduce((sum, a) => sum + a.homesSold, 0);

export function RealtyHero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] items-end overflow-hidden text-white">
      <div data-hero-image className="absolute inset-0 -z-20">
        <Image
          src={heroImage}
          alt="A modern home with tall glass walls glowing at dusk, under a spreading tree"
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-[50%_40%]"
        />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/35 to-black/30" />

      <div data-hero-content className="mx-auto w-full max-w-7xl px-6 pt-36 pb-10 lg:px-10 lg:pb-16">
        <p data-intro="1" className="text-xs font-semibold tracking-[0.3em] text-white/80 uppercase">
          {agency.address.city} real estate since {agency.founded}
        </p>
        <h1
          id="hero-title"
          className="mt-5 max-w-4xl font-display text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.95] tracking-tight text-balance"
        >
          <RisingWords>
            Find a home that feels like <em>yours.</em>
          </RisingWords>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-white/85">
          A small team of local agents who know La Jolla, Point Loma, Encinitas
          and North Park street by street.
        </p>

        <div data-intro="3" className="mt-10">
          <HeroSearch />
        </div>

        <dl data-intro="4" className="mt-10 grid max-w-2xl grid-cols-3 gap-4 border-t border-white/20 pt-6">
          {[
            { value: homesSold, suffix: "", label: "Homes sold" },
            { value: 11, suffix: "", label: "Median days to sell" },
            { value: 98, suffix: "%", label: "Of asking price" },
          ].map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-xs leading-snug text-white/70">{stat.label}</dt>
              <dd className="font-display text-4xl tabular-nums sm:text-5xl">
                <span data-count={stat.value} data-suffix={stat.suffix}>
                  {stat.value}
                  {stat.suffix}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
