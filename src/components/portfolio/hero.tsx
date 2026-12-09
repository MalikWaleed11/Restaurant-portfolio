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
      {/* Glow and grid behind the text. GSAP eases it in and drifts it on scroll. */}
      <div data-hero-image aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute top-[30%] left-[60%] size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/20 blur-[140px]" />
        <div className="absolute top-[75%] left-[10%] size-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-thyme/10 blur-[120px]" />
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
            I design &amp; build websites people <em className="text-ember">remember.</em>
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
    </section>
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
