import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon, GithubIcon } from "@/components/icons";
import { BrowserShot } from "@/components/portfolio/browser-shot";
import { PhoneVideo } from "@/components/portfolio/phone-video";
import { projects, type Project } from "@/data/portfolio";
import { StudioHeading } from "./heading";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="border-t border-line px-6 py-24 lg:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <StudioHeading
          id="work-title"
          icon="window"
          label="Selected work"
          title={
            <>
              Real sites you can
              <br className="hidden sm:block" /> <em className="text-ember">click through.</em>
            </>
          }
          note="Not just pictures: every project is a working website. Open it on your phone and try it."
        />

        {/* On big screens the cards stick and stack as you scroll. */}
        <ol className="mt-14 space-y-6">
          {projects.map((project, i) => (
            <li key={project.slug} className="lg:sticky lg:top-28">
              <ProjectCard project={project} number={i + 1} />
            </li>
          ))}
        </ol>

        <aside className="reveal mt-6 flex flex-col gap-6 rounded-2xl border border-dashed border-cream/20 p-8 sm:p-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="chip">Project {String(projects.length + 1).padStart(2, "0")} — Yours?</p>
            <h3 className="mt-4 font-display text-3xl text-balance">Your website could be next.</h3>
            <p className="mt-2 max-w-xl text-pretty text-stone">
              Restaurants, gyms, real estate agents, shops: tell me what you do
              and I&apos;ll design a site around it.
            </p>
          </div>
          <a href="#contact-form" className="btn btn-primary group shrink-0">
            Start a project
            <ArrowUpRightIcon className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </aside>
      </div>
    </section>
  );
}

function ProjectCard({ project, number }: { project: Project; number: number }) {
  const shots = project.media;
  const titleId = `project-${project.slug}`;

  return (
    <article
      aria-labelledby={titleId}
      data-stack
      className="relative overflow-hidden rounded-3xl border border-line bg-coal shadow-[0_30px_60px_-45px_rgb(0_0_0/0.4)] lg:grid lg:grid-cols-[1fr_1.15fr]"
    >
      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <p className="flex flex-wrap gap-2">
          <span className="chip">Project {String(number).padStart(2, "0")}</span>
          <span className="chip">{project.kind}</span>
        </p>
        <h3 id={titleId} className="mt-5 font-display text-4xl sm:text-5xl">
          {project.name}
        </h3>
        <p className="mt-4 leading-relaxed text-pretty text-stone">{project.summary}</p>
        <ul aria-label="Highlights" className="mt-6 flex flex-wrap gap-x-4 gap-y-2 border-t border-line pt-5">
          {project.features.map((feature) => (
            <li key={feature} className="label text-[0.625rem] text-stone">
              {feature}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={project.href} className="btn btn-primary group">
            View live site
            <ArrowUpRightIcon className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <Link href={`/case-studies/${project.slug}`} className="group inline-flex items-center gap-2 px-3 py-3 text-sm font-medium">
            Case study
            <ArrowRightIcon className="text-ember transition-transform group-hover:translate-x-1" />
          </Link>
          <a
            href={project.source}
            className="ml-auto grid size-11 place-items-center rounded-full border border-line transition hover:bg-ash"
            aria-label={`Code for ${project.name} on GitHub`}
          >
            <GithubIcon />
          </a>
        </div>
      </div>

      <div
        data-tilt-area
        style={{ backgroundImage: `radial-gradient(ellipse at 45% 45%, ${project.glow}, transparent 70%)` }}
        className="relative border-t border-line bg-ash/50 px-5 pt-8 pb-20 sm:px-10 sm:pt-12 sm:pb-24 lg:border-t-0 lg:border-l lg:py-14 lg:pr-24"
      >
        {/* A browser window with the desktop site, which tilts toward the
            mouse and opens the site. (The "View live site" button is the
            same link, so this copy stays out of the tab order.) */}
        <div data-tilt>
          <Link href={project.href} tabIndex={-1} aria-hidden="true" data-cursor="Visit" className="block">
            <BrowserShot
              image={shots.desktop}
              alt={shots.desktopAlt}
              sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 92vw"
            />
          </Link>
        </div>

        {/* And the phone version, playing. */}
        <div className="absolute right-3 -bottom-2 w-[34%] max-w-[14rem] sm:right-6 lg:right-5 lg:-bottom-4 lg:w-[36%]">
          <PhoneVideo src={shots.video} poster={shots.poster} label={shots.videoLabel} />
        </div>
      </div>

      {/* Darkens a little as the next card slides over it (see stackedCards). */}
      <div data-stack-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </article>
  );
}
