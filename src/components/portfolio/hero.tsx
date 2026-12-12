import type { CSSProperties } from "react";
import { ArrowRightIcon } from "@/components/icons";
import { me, skills } from "@/data/portfolio";
import { RisingWords } from "@/components/rising-words";

export function PortfolioHero() {
  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-svh items-center overflow-hidden pt-28 pb-20"
    >
      {/* Glows and grid behind the text. The glows drift on their own (CSS),
          and GSAP eases the whole layer in and moves it on scroll. They're
          soft gradients rather than blurred shapes, which are far cheaper
          for a phone to animate. */}
      <div data-hero-image aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute top-[30%] left-[60%] size-[56rem] -translate-x-1/2 -translate-y-1/2">
          <div className="aurora size-full rounded-full bg-[radial-gradient(closest-side,rgb(232_135_58/0.24),transparent)]" />
        </div>
        <div className="absolute top-[12%] left-[86%] size-[34rem] -translate-x-1/2 -translate-y-1/2">
          <div
            style={{ "--aurora-time": "17s" } as CSSProperties}
            className="aurora size-full rounded-full bg-[radial-gradient(closest-side,rgb(196_101_31/0.22),transparent)]"
          />
        </div>
        <div className="absolute top-[78%] left-[12%] size-[40rem] -translate-x-1/2 -translate-y-1/2">
          <div
            style={{ "--aurora-time": "26s", animationDirection: "alternate-reverse" } as CSSProperties}
            className="aurora size-full rounded-full bg-[radial-gradient(closest-side,rgb(157_179_135/0.13),transparent)]"
          />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(244_236_221/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(244_236_221/0.05)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)] bg-[size:4.5rem_4.5rem]" />
      </div>

      <div data-hero-content className="mx-auto w-full max-w-7xl px-6 lg:px-10">
        <p
          data-intro="1"
          className="inline-flex items-center gap-2.5 rounded-full border border-line bg-coal/70 px-4 py-1.5 text-sm text-cream/85"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full rounded-full bg-thyme opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2 rounded-full bg-thyme" />
          </span>
          Available for new projects
        </p>

        <h1
          id="hero-title"
          className="mt-8 max-w-5xl font-display text-[clamp(3rem,9vw,7.25rem)] leading-[0.98] font-light tracking-tight text-balance"
        >
          <RisingWords>
            I design &amp; build websites people{" "}
            <em className="relative text-ember">
              remember.
              <Scribble />
            </em>
          </RisingWords>
        </h1>

        <p className="mt-8 max-w-xl text-lg leading-relaxed text-pretty text-stone">
          I&apos;m {me.name}, a web designer and developer. I make fast,
          animated websites for businesses that want to stand out, designed
          from scratch and built to look great on every phone.
        </p>

        <div data-intro="3" className="mt-10 flex flex-wrap gap-4">
          <a href="#work" className="btn btn-primary group">
            See my work
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </a>
          <a href="#contact-form" className="btn btn-ghost">
            Hire me
          </a>
        </div>
      </div>

      <ScrollBadge />
    </section>
  );
}

/** A hand-drawn line under a word, which draws itself in (see .scribble). */
function Scribble() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 22"
      preserveAspectRatio="none"
      className="pointer-events-none absolute -bottom-[0.06em] left-[2%] h-[0.2em] w-[94%] overflow-visible"
    >
      <path
        className="scribble"
        d="M4 15 C 75 6, 160 3, 243 8 S 350 17, 396 6"
        pathLength={1}
        fill="none"
        stroke="currentColor"
        strokeWidth={3.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * A round badge in the corner of the hero, its words turning slowly around an
 * arrow, that glides down to the work. Large screens only.
 */
function ScrollBadge() {
  return (
    <a
      href="#work"
      data-intro="4"
      data-magnetic
      aria-label="Scroll down to my work"
      className="group absolute right-10 bottom-10 hidden size-36 place-items-center lg:grid xl:right-16"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full text-cream/70 motion-safe:animate-[spin_20s_linear_infinite]"
      >
        <defs>
          <path id="scroll-badge-circle" d="M50,50 m-39,0 a39,39 0 1,1 78,0 a39,39 0 1,1 -78,0" />
        </defs>
        <text className="fill-current text-[8.5px] font-semibold tracking-[0.2em] uppercase">
          <textPath href="#scroll-badge-circle" textLength="243" lengthAdjust="spacing">
            Scroll to my work ✦ Scroll to my work ✦
          </textPath>
        </text>
      </svg>
      <span className="grid size-14 place-items-center rounded-full bg-ember text-ink transition duration-500 group-hover:scale-110 group-hover:bg-cream">
        <ArrowRightIcon className="rotate-90 text-lg" />
      </span>
    </a>
  );
}

/** A strip of what I do. It loops on its own and reacts to scrolling. */
export function SkillsMarquee() {
  // Rendered twice so the -50% translate loops seamlessly.
  return (
    <div className="overflow-hidden border-y border-line bg-coal py-5" aria-hidden="true">
      <div data-marquee className="flex w-max animate-marquee gap-12 pr-12 font-display text-2xl text-cream/80 italic">
        {[...skills, ...skills].map((skill, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap">
            {skill}
            <span className="text-base text-ember not-italic">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
