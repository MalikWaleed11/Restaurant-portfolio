import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
import { RisingTitle } from "@/components/rising-words";
import { me, skills, stats, tools } from "@/data/portfolio";
import { siteUrl } from "@/lib/site-url";
import { BrowserShowcase } from "./browser-showcase";
import { HeroKnot } from "./hero-knot";

export function PortfolioHero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate overflow-hidden pt-28 pb-16 lg:pt-36 lg:pb-24"
    >
      {/* A warm ember glow behind the work, like the light from the film. */}
      <div
        aria-hidden="true"
        data-hero-image
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_55%_at_78%_45%,rgb(232_135_58/0.22),transparent_70%)] will-change-transform"
      />

      <div
        data-hero-content
        className="mx-auto grid will-change-[transform,opacity] max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10 lg:px-10"
      >
        <div>
          <p data-intro="1" className="flex items-center gap-4 text-stone">
            <span aria-hidden="true" className="h-px w-10 bg-cream/25" />
            {me.role} — open for new projects
          </p>

          <RisingTitle
            id="hero-title"
            className="mt-7 font-display text-[clamp(2.75rem,5.4vw,5rem)] leading-[1.03] text-balance"
          >
            I design &amp; build websites people{" "}
            <em className="relative text-ember">
              remember.
              <Scribble />
            </em>
          </RisingTitle>

          <p className="mt-8 max-w-xl text-lg leading-relaxed text-pretty text-stone">
            I&apos;m {me.name}. I make fast, animated websites for businesses
            that want to stand out, designed from scratch and built to look
            great on every phone.
          </p>

          <div
            data-intro="3"
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <a
              href="#contact-form"
              className="btn btn-primary group px-7 py-4 text-base"
            >
              Start a project
              <ArrowUpRightIcon className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              href="#work"
              className="group inline-flex items-center gap-2 font-medium text-cream"
            >
              See my work
              <ArrowRightIcon className="text-ember transition-transform group-hover:translate-x-1" />
            </a>
          </div>

          <dl
            data-intro="4"
            className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-line pt-8"
          >
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end gap-2">
                <dt className="label text-[0.625rem] leading-snug text-stone">
                  {stat.label}
                </dt>
                <dd className="font-display text-4xl tabular-nums sm:text-5xl">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The knot floats behind the window, peeking out over its corner. */}
        <div data-intro="2" className="relative isolate">
          <HeroKnot />
          <BrowserShowcase host={new URL(siteUrl).host} />
        </div>
      </div>
    </section>
  );
}

/**
 * A hand-drawn line under a word, which draws itself in (see .scribble):
 * after the hero's title has risen, or, lower down the page, as it scrolls
 * into view.
 */
export function Scribble({ onView = false }: { onView?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 22"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-[0.06em] left-[2%] h-[0.16em] w-[94%] overflow-visible"
    >
      <path
        className={onView ? "scribble scribble-view" : "scribble"}
        d="M4 15 C 75 6, 160 3, 243 8 S 350 17, 396 6"
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Two thin strips under the hero, sliding opposite ways: what I do, and what
 * I build with. They loop on their own and speed up as you scroll.
 */
export function SkillsMarquee() {
  const rows = [
    { items: skills, reverse: false },
    { items: tools, reverse: true },
  ];
  return (
    <div aria-hidden="true" className="border-y border-line">
      {rows.map(({ items, reverse }, r) => (
        <div
          key={r}
          className={`overflow-hidden py-3.5 ${r ? "border-t border-line" : ""}`}
        >
          {/* Rendered four times so the -50% translate loops seamlessly on wide screens. */}
          <div
            data-marquee={reverse ? "reverse" : ""}
            className={`flex w-max gap-10 pr-10 text-sm text-stone ${reverse ? "animate-[marquee_45s_linear_infinite_reverse]" : "animate-marquee"}`}
          >
            {[...items, ...items, ...items, ...items].map((item, i) => (
              <span
                key={i}
                className="flex items-center gap-10 whitespace-nowrap"
              >
                {item}
                <span className="text-[0.6rem] text-ember">✦</span>
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
