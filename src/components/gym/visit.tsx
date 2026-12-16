import Image from "next/image";
import Link from "next/link";
import racks from "@/assets/gym/space-racks.jpg";
import { ArrowRightIcon, ClockIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { GymHeading, GymLogo } from "@/components/gym/ui";
import { HoursTable, OpenStatusBadge } from "@/components/open-status";
import { gym, gymNav } from "@/data/gym";
import { copyright, me } from "@/data/portfolio";

const phoneHref = `tel:${gym.phone.replace(/\D/g, "")}`;

export function GymVisit() {
  const { street, city, region, postalCode } = gym.address;

  return (
    <section id="visit" aria-labelledby="visit-title" className="border-t border-line bg-coal py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <GymHeading
          id="visit-title"
          eyebrow="Visit"
          title={
            <>
              Come say <span className="text-volt">hi.</span>
            </>
          }
        >
          Two blocks from the river trail in East Austin, with free parking
          and bike racks out front.
        </GymHeading>

        <div className="mt-16 grid gap-6 lg:grid-cols-3">
          <div className="reveal rounded-3xl border border-line bg-ink p-8">
            <h3 className="flex items-center gap-2 font-display text-3xl uppercase">
              <ClockIcon className="text-2xl text-volt" /> Hours
            </h3>
            <OpenStatusBadge className="mt-5" hours={gym.hours} timeZone={gym.timeZone} />
            <HoursTable hours={gym.hours} timeZone={gym.timeZone} />
          </div>

          <div className="reveal relative min-h-[26rem] overflow-hidden rounded-3xl border border-line bg-ink lg:col-span-2">
            <GymMap />
            <address className="absolute right-4 bottom-4 left-4 grid gap-4 rounded-2xl border border-line bg-ink/85 p-6 not-italic backdrop-blur-md sm:right-auto sm:max-w-sm">
              <p className="flex gap-3">
                <PinIcon className="mt-1 shrink-0 text-volt" />
                <span>
                  {street}
                  <br />
                  {city}, {region} {postalCode}
                </span>
              </p>
              <p className="flex items-center gap-3">
                <PhoneIcon className="shrink-0 text-volt" />
                <a href={phoneHref} className="hover:text-volt">
                  {gym.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <MailIcon className="shrink-0 text-volt" />
                <a href={`mailto:${gym.email}`} className="hover:text-volt">
                  {gym.email}
                </a>
              </p>
            </address>
          </div>
        </div>

        <div data-clip className="grain relative mt-6 h-56 overflow-hidden rounded-3xl border border-line sm:h-72">
          <Image
            src={racks}
            alt="Rows of dumbbells racked along the gym floor"
            fill
            placeholder="blur"
            sizes="(min-width: 1280px) 1200px, 95vw"
            className="object-cover object-[50%_65%]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/40 to-transparent" />
          <p className="absolute top-1/2 left-6 max-w-xs -translate-y-1/2 font-display text-4xl leading-none uppercase sm:left-10 sm:text-5xl">
            12,000 sq ft of <span className="text-volt">iron.</span>
          </p>
        </div>
      </div>
    </section>
  );
}

/** A hand-drawn street map in SVG: no map embed or API key needed. */
function GymMap() {
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
      role="img"
      aria-label="Map showing the gym on Foundry Lane, two blocks from the river trail"
      data-map
    >
      <defs>
        <pattern id="gym-blocks" width="70" height="70" patternUnits="userSpaceOnUse">
          <rect width="70" height="70" fill="#0e100c" />
          <rect x="7" y="7" width="56" height="56" rx="4" fill="#151812" />
        </pattern>
        <radialGradient id="gym-glow">
          <stop offset="0" stopColor="#c6f432" stopOpacity="0.45" />
          <stop offset="1" stopColor="#c6f432" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill="url(#gym-blocks)" />
      {/* River and trail */}
      <path d="M-10 70 C 180 20, 320 120, 520 60 S 760 20, 820 50 L 820 -10 L -10 -10 Z" fill="#14232a" data-map-fade />
      <path
        d="M-10 100 C 180 50, 320 150, 520 90 S 760 50, 820 80"
        stroke="#c6f432"
        strokeOpacity="0.35"
        strokeWidth="3"
        strokeDasharray="10 8"
        fill="none"
        data-map-fade
      />
      {/* Park */}
      <rect x="560" y="300" width="170" height="130" rx="10" fill="#18241a" data-map-fade />
      {/* Streets */}
      <g stroke="#262a21" strokeWidth="16" fill="none" strokeLinecap="round">
        <path d="M0 260 H 800" data-draw />
        <path d="M330 120 V 500" data-draw />
        <path d="M120 500 L 260 150" data-draw />
        <path d="M480 260 V 500" data-draw />
      </g>
      <g data-map-fade fill="#a2a895" fontSize="13" fontFamily="system-ui, sans-serif" letterSpacing="2">
        <text x="30" y="250">FOUNDRY LANE</text>
        <text x="600" y="120" fill="#6f8f93">RIVER TRAIL</text>
        <text x="595" y="370" fill="#9ccf5a">PARK</text>
        <text x="342" y="470" transform="rotate(-90 342 470)">ELM ST</text>
        <text x="80" y="232" fill="#c6f432" fontWeight="700">FREE PARKING</text>
      </g>
      {/* Pin */}
      <circle cx="330" cy="260" r="90" fill="url(#gym-glow)" data-map-glow />
      <circle cx="330" cy="260" r="12" fill="#c6f432" stroke="#0a0b09" strokeWidth="4" data-map-pin />
    </svg>
  );
}

export function GymFooter() {
  return (
    <footer className="overflow-hidden border-t border-line bg-ink pt-20">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <GymLogo />
            <p className="mt-4 max-w-sm text-stone">
              Coached strength and conditioning in East Austin since {gym.founded}.
            </p>
            <a href="#trial" className="btn btn-primary mt-6 uppercase">
              Claim a free week
            </a>
          </div>

          <nav aria-label="Footer">
            <p className="eyebrow">Explore</p>
            <ul className="mt-4 space-y-3 text-cream/80">
              {gymNav.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-volt">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="eyebrow">Get in touch</p>
            <ul className="mt-4 space-y-3 text-cream/80">
              <li>
                <a href={phoneHref} className="hover:text-volt">
                  {gym.phone}
                </a>
              </li>
              <li>
                <a href={`mailto:${gym.email}`} className="hover:text-volt">
                  {gym.email}
                </a>
              </li>
              <li className="text-stone">
                {gym.address.street}, {gym.address.city}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-line pt-8 text-sm text-stone md:flex-row md:items-center md:justify-between">
          <p>
            {copyright}. {gym.fullName} is a fictional gym, designed and built
            as a portfolio project. Photography from Unsplash, animation by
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
        className="mt-10 -mb-[3vw] text-center font-display text-[34vw] leading-[0.8] tracking-tight whitespace-nowrap text-volt/[0.08] uppercase select-none"
      >
        {gym.name}
      </p>
    </footer>
  );
}
