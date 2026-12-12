import Link from "next/link";
import { ArrowRightIcon, CheckIcon, GithubIcon } from "@/components/icons";
import { BrowserShot } from "@/components/portfolio/browser-shot";
import { PhoneVideo } from "@/components/portfolio/phone-video";
import { SectionHeading } from "@/components/ui";
import { projects, type Project } from "@/data/portfolio";

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title" className="py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          id="work-title"
          eyebrow="Selected work"
          title={
            <>
              Real sites you can <em className="text-ember">click through.</em>
            </>
          }
        >
          Not just pictures: every project is a working website. Open it on your
          phone and try it.
        </SectionHeading>

        <ol className="mt-16 space-y-8">
          {projects.map((project, i) => (
            <li key={project.slug}>
              <ProjectCard project={project} number={i + 1} />
            </li>
          ))}
        </ol>

        <aside className="reveal mt-8 flex flex-col gap-6 rounded-[2rem] border border-dashed border-cream/20 p-8 sm:p-12 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-lg text-ember tabular-nums">
              {String(projects.length + 1).padStart(2, "0")} — Your business?
            </p>
            <h3 className="mt-2 font-display text-3xl font-light text-balance">
              Your website could be next.
            </h3>
            <p className="mt-2 max-w-xl text-pretty text-stone">
              Restaurants, gyms, real estate agents, shops: tell me what you do and
              I&apos;ll design a site around it.
            </p>
          </div>
          <a href="#contact-form" className="btn btn-primary group shrink-0">
            Start a project
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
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
      data-spotlight
      className="overflow-hidden rounded-[2rem] border border-line bg-coal transition-colors duration-500 lg:grid lg:grid-cols-[1.3fr_1fr]"
    >
      <div
        data-tilt-area
        style={{ backgroundImage: `radial-gradient(ellipse at 30% 40%, ${project.glow}, transparent 65%)` }}
        className="relative px-5 pt-8 pb-20 sm:px-10 sm:pt-12 sm:pb-24 lg:py-16 lg:pr-24"
      >
        {/* A browser window with the desktop site, which tilts toward the
            mouse and opens the site. (The "View live site" button below is
            the same link, so this copy stays out of the tab order.) */}
        <div data-tilt>
          <Link href={project.href} tabIndex={-1} aria-hidden="true" data-cursor="Visit" className="block">
            <BrowserShot
              image={shots.desktop}
              alt={shots.desktopAlt}
              sizes="(min-width: 1280px) 640px, (min-width: 1024px) 50vw, 92vw"
            />
          </Link>
        </div>

        {/* And the phone version, playing. */}
        <div
          data-speed="-36"
          data-depth="10"
          className="absolute right-3 -bottom-2 w-[36%] max-w-[15.5rem] sm:right-6 lg:right-5 lg:-bottom-4 lg:w-[38%]"
        >
          <PhoneVideo src={shots.video} poster={shots.poster} label={shots.videoLabel} />
        </div>
      </div>

      <div className="reveal flex flex-col justify-center p-8 sm:p-12">
        <p className="font-display text-lg text-ember tabular-nums">
          {String(number).padStart(2, "0")} — {project.kind}
        </p>
        <h3 id={titleId} className="mt-3 font-display text-4xl font-light sm:text-5xl">
          {project.name}
        </h3>
        <p className="mt-4 leading-relaxed text-pretty text-stone">{project.summary}</p>
        <ul className="mt-6 space-y-2.5">
          {project.features.map((feature) => (
            <li key={feature} className="flex items-start gap-3 text-cream/85">
              <CheckIcon className="mt-1 shrink-0 text-thyme" />
              {feature}
            </li>
          ))}
        </ul>
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Built with">
          {project.stack.map((tool) => (
            <li key={tool} className="rounded-full border border-line px-3 py-1 text-xs text-stone">
              {tool}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={project.href} className="btn btn-primary group">
            View live site
            <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
          </Link>
          <Link href={`/case-studies/${project.slug}`} className="btn btn-ghost">
            Read the case study
          </Link>
          <a href={project.source} className="btn btn-ghost px-4" aria-label={`Code for ${project.name} on GitHub`}>
            <GithubIcon className="text-base" />
          </a>
        </div>
      </div>
    </article>
  );
}
