import Image from "next/image";
import personalTraining from "@/assets/gym/personal-training.jpg";
import { ArrowRightIcon, CheckIcon, QuoteIcon } from "@/components/icons";
import { GymHeading } from "@/components/gym/ui";
import { coaches, testimonials, type CoachId } from "@/data/gym";

const perks = [
  "A program written for your body, schedule and goals",
  "Form checks on every lift, so you progress without injury",
  "Weekly check-ins and adjustments in the VOLT app",
];

export function GymCoaching() {
  return (
    <section id="coaches" aria-labelledby="coaches-title" className="py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div
            data-clip
            data-parallax
            className="grain relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line lg:order-last"
          >
            <Image
              src={personalTraining}
              alt="A coach spotting a member through a heavy bench press"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 45vw, 90vw"
              className="object-cover"
            />
            <p className="absolute bottom-5 left-5 -skew-x-6 rounded-lg bg-volt px-3 py-1.5 font-display text-xl text-ink uppercase">
              1-on-1 coaching
            </p>
          </div>

          <div>
            <GymHeading
              id="coaches-title"
              eyebrow="Personal training"
              scrub
              title={
                <>
                  A coach in <span className="text-volt">your corner.</span>
                </>
              }
            >
              Work one-on-one with a coach who learns how you move, writes your
              plan and is there for the heavy days.
            </GymHeading>
            <ul className="mt-8 space-y-3">
              {perks.map((perk) => (
                <li key={perk} className="reveal flex items-start gap-3 text-cream/85">
                  <CheckIcon className="mt-1 shrink-0 text-volt" />
                  {perk}
                </li>
              ))}
            </ul>
            <a href="#trial" className="reveal btn btn-primary group mt-10 uppercase">
              Book a free consult
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>

        <h3 className="reveal mt-28 font-display text-4xl uppercase sm:text-5xl">Meet the coaches</h3>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {(Object.keys(coaches) as CoachId[]).map((id) => {
            const coach = coaches[id];
            return (
              <li
                key={id}
                className="reveal group overflow-hidden rounded-3xl border border-line bg-coal transition-[border-color,box-shadow] duration-500 pointer-fine:hover:border-volt/50 pointer-fine:hover:shadow-[0_0_48px_-14px_rgb(198_244_50/0.5)]"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={coach.image}
                    alt={coach.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 768px) 30vw, 90vw"
                    className="object-cover grayscale transition duration-700 group-hover:scale-105 group-hover:grayscale-0"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-coal via-transparent to-transparent" />
                </div>
                <div className="-mt-16 relative p-6">
                  <p className="eyebrow">{coach.role}</p>
                  <h4 className="mt-2 font-display text-4xl uppercase">{coach.name}</h4>
                  <ul className="mt-4 flex flex-wrap gap-2" aria-label="Specialties">
                    {coach.specialties.map((s) => (
                      <li key={s} className="rounded-full border border-line px-3 py-1 text-xs text-stone">
                        {s}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 border-l-2 border-volt pl-4 text-pretty text-cream/80 italic">
                    “{coach.quote}”
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function GymTestimonials() {
  return (
    <section aria-labelledby="results-title" className="relative overflow-hidden border-y border-line bg-coal py-24 lg:py-32">
      {/* A huge, faint backdrop word. It's drawn by CSS from data-text, so it
          stays pure decoration: not text to read or check for contrast. */}
      <div
        aria-hidden="true"
        data-speed="60"
        data-text="Results"
        className="text-outline pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 font-display text-[28vw] leading-none whitespace-nowrap text-cream/[0.06] uppercase select-none before:content-[attr(data-text)]"
      />
      <div className="relative mx-auto max-w-7xl px-6 lg:px-10">
        <GymHeading
          id="results-title"
          eyebrow="Members"
          align="center"
          title={
            <>
              Real people, <span className="text-volt">real progress.</span>
            </>
          }
        />
        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.name} className="reveal flex flex-col rounded-3xl border border-line bg-ink p-8">
              <QuoteIcon className="text-3xl text-volt" />
              <blockquote className="mt-5 flex-1 text-lg leading-relaxed text-pretty">{t.quote}</blockquote>
              <p className="mt-6 text-sm">
                <span className="font-bold">{t.name}</span>
                <span className="text-stone"> · {t.detail}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
