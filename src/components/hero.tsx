import Image from "next/image";
import heroImage from "@/assets/images/hero.jpg";
import { Embers } from "@/components/embers";
import { ArrowDownIcon, ArrowRightIcon } from "@/components/icons";
import { OpenStatusBadge } from "@/components/open-status";
import { site } from "@/data/site";
import { RisingWords } from "@/components/rising-words";

export function Hero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="grain relative flex min-h-[100svh] items-end overflow-hidden"
    >
      <Image
        src={heroImage}
        alt="Guests sharing plates and wine at a candlelit table"
        fill
        preload
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover"
        data-hero-image
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-ink/80 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_left,rgb(232_135_58/0.25),transparent_60%)]"
      />
      <Embers className="absolute inset-0 -z-10 size-full mix-blend-screen" />

      <div
        data-hero-content
        className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-40 pb-16 lg:px-10 lg:pb-24"
      >
        <p data-intro="1" className="eyebrow">
          {site.tagline} · {site.address.city}
        </p>
        <h1
          id="hero-title"
          className="mt-6 max-w-4xl font-display text-5xl leading-[0.95] font-light text-balance sm:text-7xl lg:text-8xl"
        >
          <RisingWords>
            Cooked over fire, <em className="text-ember">served</em> with heart.
          </RisingWords>
        </h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-pretty text-cream/80">
          Seasonal plates from Pacific Northwest farms, cooked in an open
          oak-and-cherry hearth and paired with natural wines from small
          growers.
        </p>

        <div data-intro="3" className="mt-10 flex flex-wrap items-center gap-4">
          <a href="#reserve" className="btn btn-primary group">
            Reserve a table
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#menu" className="btn btn-ghost">
            Explore the menu
          </a>
        </div>

        <div
          data-intro="4"
          className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-6"
        >
          <OpenStatusBadge />
          <a
            href="#story"
            className="group inline-flex items-center gap-3 text-sm text-cream/70 transition hover:text-cream"
          >
            Scroll to discover
            <span className="grid size-9 place-items-center rounded-full border border-line transition group-hover:border-ember">
              <ArrowDownIcon className="motion-safe:animate-bounce" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

const marqueeWords = [
  "Live-fire cooking",
  "Local farms",
  "Natural wine",
  "Seasonal menu",
  "Sunday brunch",
  "Private dining",
];

export function Marquee() {
  // The list is rendered twice so the -50% translate loops seamlessly.
  return (
    <div className="overflow-hidden border-y border-line bg-coal py-5" aria-hidden="true">
      <div data-marquee className="flex w-max animate-marquee gap-12 pr-12 font-display text-2xl text-cream/80 italic">
        {[...marqueeWords, ...marqueeWords].map((word, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap">
            {word}
            <span className="text-base text-ember not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
