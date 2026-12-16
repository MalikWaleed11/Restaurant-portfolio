import Link from "next/link";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/icons";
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
            <p className="eyebrow">Project {String(projects.length + 1).padStart(2, "0")}: yours?</p>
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
        <p className="label text-stone">
          <span className="text-ember">{String(number).padStart(2, "0")}</span> · {project.kind}
        </p>
        <h3 id={titleId} className="mt-5 font-display text-4xl sm:text-5xl">
          {project.name}
        </h3>
        <p className="mt-4 leading-relaxed text-pretty text-stone">{project.summary}</p>
        <ul aria-label="Highlights" className="mt-6 flex flex-wrap gap-2">
          {project.features.map((feature) => (
            <li key={feature} className="rounded-full border border-line px-3 py-1 text-xs text-stone">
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
        </div>
      </div>

      {/* As the card scrolls in, its screens fly in and land (see flyIn). */}
      <div
        data-tilt-area
        data-fly
        style={{ backgroundImage: `radial-gradient(ellipse at 45% 45%, ${project.glow}, transparent 70%)` }}
        className="relative border-t border-line bg-ash/50 px-5 pt-8 pb-20 sm:px-10 sm:pt-12 sm:pb-24 lg:border-t-0 lg:border-l lg:py-14 lg:pr-24"
      >
        <div className="relative">
          {/* The shadow the window casts on the card, tightening as it lands. */}
          <div
            data-fly-shadow
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[8%] -bottom-5 h-14 rounded-[50%] bg-black/55 blur-2xl"
          />
          {/* A browser window with the desktop site, which tilts toward the
              mouse and opens the site. (The "View live site" button is the
              same link, so this copy stays out of the tab order.) */}
          <div data-fly-screen>
            <div data-tilt>
              <Link href={project.href} tabIndex={-1} aria-hidden="true" data-cursor="Visit" className="block">
                <BrowserShot
                  image={shots.desktop}
                  alt={shots.desktopAlt}
                  sizes="(min-width: 1280px) 600px, (min-width: 1024px) 50vw, 92vw"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* And the phone version, playing, bobbing gently once it's landed. */}
        <div className="absolute right-3 -bottom-2 w-[34%] max-w-[14rem] sm:right-6 lg:right-5 lg:-bottom-4 lg:w-[36%]">
          <div data-fly-phone>
            <div className="screen-float">
              <PhoneVideo src={shots.video} poster={shots.poster} label={shots.videoLabel} />
            </div>
          </div>
        </div>
      </div>

      {/* Darkens a little as the next card slides over it (see stackedCards). */}
      <div data-stack-shade aria-hidden="true" className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </article>
  );
}
