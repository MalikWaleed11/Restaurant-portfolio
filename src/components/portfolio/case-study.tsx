import { Anton, Archivo, Bricolage_Grotesque, Inter_Tight, Manrope } from "next/font/google";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon, GithubIcon } from "@/components/icons";
import { BrowserShot } from "@/components/portfolio/browser-shot";
import { PhoneVideo } from "@/components/portfolio/phone-video";
import { RisingTitle } from "@/components/rising-words";
import { SectionHeading } from "@/components/ui";
import type { CaseStudy, Scores } from "@/data/case-studies";
import type { Project } from "@/data/portfolio";
import { siteUrl } from "@/lib/site-url";

/*
 * The sections of a case study page (app/case-studies/[slug]). They lay out
 * a project from data/portfolio.ts and its story from data/case-studies.ts.
 */

// The other projects' typefaces, for the samples in "Design". They aren't
// preloaded: a browser only downloads the two a page actually shows.
const anton = Anton({ subsets: ["latin"], weight: "400", preload: false });
const archivo = Archivo({ subsets: ["latin"], preload: false });
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], axes: ["wdth"], preload: false });
const interTight = Inter_Tight({ subsets: ["latin"], preload: false });
const manrope = Manrope({ subsets: ["latin"], preload: false });

const fontClass: Record<string, string> = {
  // Set heavy and condensed, the way the restaurant uses it.
  "Bricolage Grotesque": `${bricolage.className} font-bold [font-stretch:78%]`,
  // The restaurant's body text is the portfolio's own sans.
  Geist: "font-sans",
  Anton: anton.className,
  Archivo: archivo.className,
  "Inter Tight": `${interTight.className} font-semibold tracking-tight`,
  Manrope: manrope.className,
};

export function CaseStudyHero({ project, study }: { project: Project; study: CaseStudy }) {
  const shots = project.media;
  return (
    <section id="top" aria-labelledby="case-title" className="relative isolate overflow-hidden pt-28 pb-20 lg:pt-36 lg:pb-28">
      {/* A glow in the project's colour. GSAP drifts it with the mouse. */}
      <div data-hero-image aria-hidden="true" className="absolute inset-0 -z-10">
        <div
          style={{ backgroundColor: project.glow }}
          className="absolute top-[18%] left-[70%] size-[44rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px]"
        />
      </div>

      <div data-hero-content className="mx-auto max-w-7xl px-6 lg:px-10">
        <Link
          href="/#work"
          data-intro="1"
          className="inline-flex items-center gap-1.5 text-sm text-stone transition hover:text-cream"
        >
          <ChevronLeftIcon />
          All work
        </Link>
        <p data-intro="1" className="eyebrow mt-10">
          Case study · {project.kind}
        </p>
        <RisingTitle
          id="case-title"
          className="mt-5 max-w-5xl font-display text-[clamp(3rem,8.5vw,6.75rem)] leading-[0.98] tracking-tight text-balance"
        >
          {project.name}
        </RisingTitle>
        {/* Shown from the first paint, so it's what the page is measured by. */}
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-stone sm:text-xl">{study.headline}</p>
        <div data-intro="3" className="mt-10 flex flex-wrap gap-3">
          <Link href={project.href} className="btn btn-primary group">
            View live site
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </Link>
          <a href={project.source} className="btn btn-ghost">
            <GithubIcon className="text-base" />
            See the code
          </a>
        </div>
      </div>

      {/* The site on a laptop and on a phone. On screen from the start, so no wipe. */}
      <div className="mx-auto mt-16 max-w-7xl px-6 lg:mt-20 lg:px-10">
        <div className="relative pr-[12%] sm:pr-[14%]">
          <BrowserShot
            image={shots.desktop}
            alt={shots.desktopAlt}
            sizes="(min-width: 1280px) 1050px, 84vw"
            preload
            wipe={false}
          />
          <div data-speed="-40" className="absolute right-0 -bottom-10 w-[30%] max-w-[16rem] lg:w-[24%]">
            <PhoneVideo src={shots.video} poster={shots.poster} label={shots.videoLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function AtAGlance({ project, study }: { project: Project; study: CaseStudy }) {
  const facts = [
    { label: "Project", value: project.kind },
    { label: "Client", value: "Concept project" },
    { label: "My role", value: "Design and development" },
    { label: "Built with", value: project.stack.join(", ") },
  ];
  return (
    <section aria-label="At a glance" className="border-y border-line bg-coal">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-6 py-10 lg:grid-cols-5 lg:px-10 lg:py-12">
        {facts.map((fact) => (
          <div key={fact.label} className={fact.label === "Built with" ? "col-span-2 lg:col-span-1" : ""}>
            <dt className="text-xs font-semibold tracking-[0.2em] text-stone uppercase">{fact.label}</dt>
            <dd className="mt-2 text-pretty text-cream">{fact.value}</dd>
          </div>
        ))}
        <div>
          <dt className="text-xs font-semibold tracking-[0.2em] text-stone uppercase">Automated tests</dt>
          <dd className="mt-1 font-display text-3xl text-ember tabular-nums">
            <span data-count={study.tests}>{study.tests}</span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

export function Brief({ study }: { study: CaseStudy }) {
  return (
    <section aria-labelledby="brief-title" className="py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="brief-title" eyebrow="The brief" title={<>What the site <em className="text-ember">had to do.</em></>} />

        <p className="reveal mt-10 flex max-w-3xl flex-col gap-3 rounded-2xl border border-dashed border-cream/20 p-6 text-pretty text-cream/85 sm:flex-row sm:items-start sm:gap-4">
          <span className="shrink-0 self-start rounded-full border border-thyme/40 px-3 py-1 text-xs font-semibold tracking-wide text-thyme">
            Concept project
          </span>
          <span>{study.concept}</span>
        </p>

        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {study.brief.map((item, i) => (
            <li key={item.title} className="reveal border-t border-line pt-6">
              <p className="font-display text-lg text-ember tabular-nums">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-3 font-display text-2xl">{item.title}</h3>
              <p className="mt-3 leading-relaxed text-pretty text-stone">{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Features({ study }: { study: CaseStudy }) {
  return (
    <section aria-labelledby="features-title" className="border-t border-line py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          id="features-title"
          eyebrow="What I built"
          title={<>The features that <em className="text-ember">do the work.</em></>}
        >
          Each one is live on the site. Open it and try them yourself.
        </SectionHeading>

        <ol className="mt-16 space-y-20 lg:mt-24 lg:space-y-32">
          {study.features.map((feature, i) => (
            <li key={feature.title} className="grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-16">
              <div data-tilt className={i % 2 ? "lg:order-last" : ""}>
                <BrowserShot
                  image={feature.image}
                  alt={feature.alt}
                  sizes="(min-width: 1280px) 680px, (min-width: 1024px) 52vw, 92vw"
                />
              </div>
              <div className="reveal">
                <p className="font-display text-lg text-ember tabular-nums">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-2 font-display text-3xl text-balance sm:text-4xl">{feature.title}</h3>
                <p className="mt-4 leading-relaxed text-pretty text-stone">{feature.text}</p>
                <div data-spotlight className="mt-6 rounded-2xl border border-line bg-coal p-5 transition-colors duration-500 sm:p-6">
                  <p className="text-xs font-semibold tracking-[0.2em] text-thyme uppercase">Why it matters</p>
                  <p className="mt-2 leading-relaxed text-pretty text-cream/90">{feature.why}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Design({ study }: { study: CaseStudy }) {
  const { design } = study;
  return (
    <section aria-labelledby="design-title" className="border-t border-line py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1fr_1.15fr] lg:gap-20 lg:px-10">
        <SectionHeading id="design-title" eyebrow="Design" title={<>A look that <em className="text-ember">fits.</em></>}>
          {design.summary}
        </SectionHeading>

        <div className="space-y-10">
          <div>
            <h3 className="reveal text-xs font-semibold tracking-[0.2em] text-stone uppercase">Colours</h3>
            <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {design.palette.map((colour) => (
                <li key={colour.hex} className="reveal">
                  <div
                    style={{ backgroundColor: colour.hex }}
                    className="aspect-[4/3] rounded-2xl ring-1 ring-line ring-inset sm:aspect-square"
                  />
                  <p className="mt-3 text-sm text-cream">{colour.name}</p>
                  <p className="text-xs text-stone uppercase tabular-nums">{colour.hex}</p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="reveal text-xs font-semibold tracking-[0.2em] text-stone uppercase">Type</h3>
            <ul className="mt-4 grid grid-cols-2 gap-4">
              {design.fonts.map((font) => (
                <li key={font.name} data-spotlight className="reveal rounded-2xl border border-line bg-coal p-5 transition-colors duration-500 sm:p-6">
                  <p aria-hidden="true" className={`${fontClass[font.name] ?? ""} text-6xl leading-none text-cream`}>
                    Aa
                  </p>
                  <p className="mt-5 text-cream">{font.name}</p>
                  <p className="text-sm text-stone">{font.use}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Build({ project, study }: { project: Project; study: CaseStudy }) {
  const pageSpeed = `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(`${siteUrl}${project.href}`)}`;
  return (
    <section aria-labelledby="build-title" className="border-t border-line bg-coal py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-20 lg:px-10">
        <div>
          <SectionHeading id="build-title" eyebrow="How it's built" title={<>Solid <em className="text-ember">under the hood.</em></>} />
          <ul className="mt-10 space-y-5">
            {study.build.map((point) => (
              <li key={point} className="reveal flex items-start gap-3 leading-relaxed text-pretty text-cream/85">
                <CheckIcon className="mt-1 shrink-0 text-thyme" />
                {point}
              </li>
            ))}
          </ul>
        </div>

        <aside
          aria-label="Check it yourself"
          data-spotlight
          className="reveal self-start rounded-[2rem] border border-line bg-ink p-8 transition-colors duration-500 sm:p-10"
        >
          <p className="font-display text-7xl text-ember tabular-nums">
            <span data-count={study.tests}>{study.tests}</span>
          </p>
          <p className="mt-3 text-pretty text-stone">
            automated tests check the site&apos;s rules and sums, so a change can&apos;t quietly break them.
          </p>
          <ul className="mt-8 flex flex-wrap gap-2" aria-label="Built with">
            {project.stack.map((tool) => (
              <li key={tool} className="rounded-full border border-line px-3 py-1 text-xs text-stone">
                {tool}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-col gap-3 border-t border-line pt-8">
            <a href={project.source} className="inline-flex items-center gap-2 text-cream transition hover:text-ember">
              <GithubIcon className="text-lg" />
              Read the code on GitHub
            </a>
            <a href={pageSpeed} className="inline-flex items-center gap-2 text-cream transition hover:text-ember">
              <ArrowRightIcon />
              Test its speed with Google PageSpeed
            </a>
          </div>
        </aside>
      </div>
    </section>
  );
}

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-12-09" → "December 9, 2026" */
const longDate = (iso: string) => {
  const [year, month, day] = iso.split("-").map(Number);
  return `${months[month - 1]} ${day}, ${year}`;
};

/** Lighthouse results for the live page, shown the way Lighthouse shows them. */
export function SpeedScores({ project, scores }: { project: Project; scores: Scores }) {
  const pageSpeed = `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(`${siteUrl}${project.href}`)}`;
  const rings = [
    { label: "Performance", value: scores.performance },
    { label: "Accessibility", value: scores.accessibility },
    { label: "Best practices", value: scores.bestPractices },
    { label: "SEO", value: scores.seo },
  ];
  return (
    <section aria-labelledby="speed-title" className="border-t border-line py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="speed-title" eyebrow="Speed" title={<>Scores from <em className="text-ember">Google&apos;s own test.</em></>}>
          Lighthouse, Google&apos;s tool for checking websites, run three times on the live site on a
          simulated phone on {longDate(scores.measured)}. These are the middle scores: they move a
          little from run to run.
        </SectionHeading>

        <ul className="mt-14 grid grid-cols-2 gap-10 sm:grid-cols-4">
          {rings.map((ring) => (
            <li key={ring.label} className="reveal flex flex-col items-center text-center">
              <ScoreRing value={ring.value} />
              <p className="mt-4 text-cream">
                {ring.label}
                <span className="sr-only">: {ring.value} out of 100</span>
              </p>
            </li>
          ))}
        </ul>

        <p className="reveal mt-14 text-center">
          <a href={pageSpeed} className="btn btn-ghost">
            Run the test yourself
            <ArrowRightIcon />
          </a>
        </p>
      </div>
    </section>
  );
}

/** A score from 0 to 100 in a ring, coloured like Lighthouse's: good, fair or poor. */
function ScoreRing({ value }: { value: number }) {
  const tone = value >= 90 ? "text-thyme" : value >= 50 ? "text-ember" : "text-red-400";
  return (
    <div aria-hidden="true" className={`relative size-28 sm:size-32 ${tone}`}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90">
        <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="8" />
        {/* GSAP fills the ring up to its value as it scrolls in (data-ring). */}
        <circle
          data-ring
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${value} 100`}
        />
      </svg>
      <span data-count={value} className="absolute inset-0 grid place-items-center font-display text-4xl tabular-nums">
        {value}
      </span>
    </div>
  );
}

export function NextStudy({ project }: { project: Project }) {
  return (
    <nav aria-label="Next case study" className="border-t border-line">
      <Link
        href={`/case-studies/${project.slug}`}
        data-cursor="Read"
        className="group mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-16 lg:px-10 lg:py-24"
      >
        <span>
          <span className="eyebrow block">Next case study</span>
          <span className="mt-4 block font-display text-5xl leading-none tracking-tight transition group-hover:text-ember sm:text-7xl">
            {project.name}
          </span>
          <span className="mt-3 block text-stone">{project.kind}</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-14 shrink-0 place-items-center rounded-full border border-line text-2xl transition group-hover:border-ember group-hover:bg-ember group-hover:text-ink sm:size-20"
        >
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
    </nav>
  );
}
