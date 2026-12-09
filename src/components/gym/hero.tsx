import Image from "next/image";
import heroImage from "@/assets/gym/hero.jpg";
import { ArrowRightIcon, BoltIcon } from "@/components/icons";
import { OpenStatusBadge } from "@/components/open-status";
import { gym, marqueeWords, timetable } from "@/data/gym";
import { toMinutes } from "@/lib/hours";
import { RisingWords } from "@/components/rising-words";

const weekdayHours = gym.hours.mon[0];
const hoursOpen = (toMinutes(weekdayHours.close) - toMinutes(weekdayHours.open)) / 60;

const stats = [
  { value: timetable.length, label: "Coached classes a week" },
  { value: hoursOpen, label: "Hours open on weekdays" },
  { value: 0, prefix: "$", label: "Joining fee", static: true },
];

export function GymHero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="grain relative flex min-h-[100svh] items-end overflow-hidden"
    >
      <Image
        src={heroImage}
        alt="A woman pressing a loaded barbell overhead in a squat rack against a brick wall"
        fill
        preload
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover object-[50%_35%]"
        data-hero-image
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/75 to-ink/25" />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_left,rgb(198_244_50/0.18),transparent_55%)]"
      />

      <div data-hero-content className="relative z-10 mx-auto w-full max-w-7xl px-6 pt-36 pb-10 lg:px-10 lg:pb-16">
        <div data-intro="1">
          <OpenStatusBadge hours={gym.hours} timeZone={gym.timeZone} className="!py-1.5 text-xs" />
        </div>
        <h1
          id="hero-title"
          className="mt-5 max-w-5xl font-display text-[clamp(4.25rem,20vw,12rem)] leading-[0.88] text-balance uppercase"
        >
          <RisingWords>
            Stronger every <span className="text-volt">week.</span>
          </RisingWords>
        </h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty text-cream/80">
          Coached classes, personal training and an open gym from 5am in East
          Austin. Your first week is on us.
        </p>

        <div data-intro="3" className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#trial" className="btn btn-primary group uppercase">
            Claim a free week
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#timetable" className="btn btn-ghost uppercase">
            See the timetable
          </a>
        </div>

        <dl data-intro="4" className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-line pt-6">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-xs leading-snug text-stone">{stat.label}</dt>
              <dd className="font-display text-4xl text-volt tabular-nums sm:text-5xl">
                {stat.prefix}
                <span data-count={stat.static ? undefined : stat.value}>{stat.value}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** A tilted strip of words that loops on its own and reacts to scrolling. */
export function GymMarquee() {
  // The list is rendered twice so the -50% translate loops seamlessly.
  return (
    <div className="relative z-10 -my-3 overflow-hidden py-3" aria-hidden="true">
      <div className="-mx-4 -rotate-2 bg-volt py-3 text-ink shadow-[0_10px_40px_rgb(198_244_50/0.25)]">
        <div data-marquee className="flex w-max animate-marquee gap-8 pr-8 font-display text-3xl uppercase">
          {[...marqueeWords, ...marqueeWords].map((word, i) => (
            <span key={i} className="flex items-center gap-8 whitespace-nowrap">
              {word}
              <BoltIcon className="fill-current text-2xl" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
