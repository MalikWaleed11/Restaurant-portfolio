import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BoltIcon,
  CalendarIcon,
  GithubIcon,
  GridIcon,
  MailIcon,
  PhoneIcon,
  PlayIcon,
  SearchIcon,
} from "@/components/icons";
import { ContactForm } from "@/components/portfolio/contact-form";
import { copyright, glance, hireHref, me, portfolioNav, projects, services, steps } from "@/data/portfolio";
import { Mark } from "./header";
import { StudioHeading } from "./heading";
import { Scribble } from "./hero";

const SERVICE_ICONS: Record<(typeof services)[number]["icon"], ReactNode> = {
  design: <GridIcon />,
  speed: <BoltIcon />,
  motion: <PlayIcon />,
  phone: <PhoneIcon />,
  booking: <CalendarIcon />,
  search: <SearchIcon />,
};

const section = "border-t border-line px-6 py-24 lg:px-10 lg:py-32";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className={section}>
      <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow reveal">About</p>
          <h2
            id="about-title"
            data-split
            className="mt-6 font-display text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] text-balance"
          >
            Hi, I&apos;m Malik. I sweat the <em className="text-ember">details.</em>
          </h2>
          <div className="reveal mt-8 max-w-xl space-y-5 text-lg leading-relaxed text-pretty text-stone">
            <p>
              I care about the things that make a website feel premium: the
              type, the motion, and how it feels under your thumb on a phone.
            </p>
            <p>
              A good site should make people want to visit, book or buy.
              That&apos;s what I design for, and the projects below are working
              sites you can try for yourself.
            </p>
          </div>
          <ul className="mt-10 max-w-xl border-t border-line">
            {[
              "Designed from scratch, never a template.",
              "Phones first: that's where your customers are.",
              "Motion that helps, and switches off for anyone who prefers less.",
            ].map((line) => (
              <li key={line} className="reveal flex items-center gap-4 border-b border-line py-4 text-cream/85">
                <span aria-hidden="true" className="h-4 w-px bg-ember" />
                {line}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-5 lg:pt-24">
          <div className="reveal rounded-2xl border border-line bg-coal p-6 sm:p-8">
            <p className="label text-stone">What I bring</p>
            <ol className="mt-5 space-y-4">
              {services.slice(0, 4).map((service, i) => (
                <li key={service.title} className="grid grid-cols-[2rem_1fr] gap-2">
                  <span className="font-display text-sm text-ember tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-medium">{service.title}</span>
                    <span className="block text-sm text-stone">{service.text.split(". ")[0].replace(/\.$/, "")}.</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div className="reveal rounded-2xl border border-line bg-coal p-6 sm:p-8">
            <p className="label text-stone">The short version</p>
            <dl className="mt-4">
              {glance.map((row) => (
                <div key={row.label} className="flex items-baseline justify-between gap-6 border-b border-line py-3 last:border-0">
                  <dt className="text-sm text-stone">{row.label}</dt>
                  <dd className="text-right text-sm font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className={section}>
      <div className="mx-auto max-w-7xl">
        <StudioHeading
          id="services-title"
          label="Services"
          title={
            <>
              Everything your site
              <br className="hidden sm:block" /> <em className="text-ember">needs.</em>
            </>
          }
          note="From the first sketch to the live site, so you deal with one person the whole way."
        />

        {/* A dark band: the one-person pitch. */}
        <div className="studio-night reveal relative mt-14 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_80%_50%,rgb(232_135_58/0.16),transparent_60%)] p-8 sm:p-12 lg:p-14">
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="label text-stone">One person, start to finish</p>
              <p className="mt-5 max-w-2xl font-display text-[clamp(1.75rem,3.4vw,2.75rem)] leading-[1.1] text-balance">
                Designer, developer and the one who gets you on Google.
              </p>
              <p className="mt-5 max-w-xl leading-relaxed text-pretty text-stone">
                Most businesses juggle a designer, a developer and someone for
                search. I do all three, so nothing gets lost between them, and
                you always know who to ask.
              </p>
            </div>
            <ThreeInOne />
          </div>
        </div>

        <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <li
              key={service.title}
              data-spotlight
              className="reveal rounded-2xl border border-line bg-coal p-6 transition-colors duration-500 sm:p-7"
            >
              <span aria-hidden="true" className="grid size-10 place-items-center rounded-lg border border-line text-lg text-ember">
                {SERVICE_ICONS[service.icon]}
              </span>
              <h3 className="mt-8 text-lg font-medium">{service.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-stone">{service.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * Three overlapping circles, design, code and Google, with me where they
 * meet. Decorative: the band's text says the same.
 */
function ThreeInOne() {
  const circles = [
    { cx: 92, cy: 88, label: "Design", x: 62, y: 70 },
    { cx: 148, cy: 88, label: "Code", x: 178, y: 70 },
    { cx: 120, cy: 136, label: "Google", x: 120, y: 178 },
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 240 220" className="hidden w-64 justify-self-center lg:block">
      {circles.map((c) => (
        <circle key={c.label} cx={c.cx} cy={c.cy} r="58" fill="rgb(232 135 58 / 0.08)" stroke="currentColor" strokeOpacity="0.35" />
      ))}
      {circles.map((c) => (
        <text key={c.label} x={c.x} y={c.y} textAnchor="middle" className="fill-stone font-display text-[13px]">
          {c.label}
        </text>
      ))}
      <circle cx="120" cy="104" r="19" className="fill-ember" />
      <text x="120" y="109" textAnchor="middle" className="fill-ink font-display text-[13px] font-bold">
        Me
      </text>
    </svg>
  );
}

export function Process() {
  return (
    <section id="process" aria-labelledby="process-title" className={section}>
      <div className="mx-auto max-w-7xl">
        <StudioHeading
          id="process-title"
          label="Process"
          title={
            <>
              Four steps from idea
              <br className="hidden sm:block" /> to <em className="text-ember">launch.</em>
            </>
          }
          note="You see the site at every step, so there are no surprises at the end."
        />
        <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="reveal flex min-h-64 flex-col rounded-2xl border border-line bg-coal p-6 sm:p-7">
              <span className="font-display text-5xl text-ember tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-auto pt-12 font-display text-3xl">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-pretty text-stone">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** A way to reach me, as a small card. */
function Reach({ href, icon, name, detail, action }: { href: string; icon: ReactNode; name: string; detail: string; action: string }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group reveal flex flex-col rounded-2xl border border-line bg-coal p-5 transition hover:border-cream/30"
    >
      <span className="flex items-start justify-between">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-full border border-line text-lg">
          {icon}
        </span>
        <span className="flex items-center gap-1 text-xs text-stone transition group-hover:text-cream">
          {action}
          <ArrowUpRightIcon />
        </span>
      </span>
      <span className="mt-6 font-medium">{name}</span>
      <span className="mt-1 truncate text-sm text-stone">{detail}</span>
    </a>
  );
}

export function Contact() {
  return (
    <section id="contact" aria-labelledby="contact-title" className={section}>
      <div className="mx-auto max-w-7xl">
        <StudioHeading
          id="contact-title"
          label="Contact"
          title={
            <>
              Have a project <em className="text-ember">in mind?</em>
            </>
          }
          note="Tell me a little about your business and what you need, and I'll get back to you with ideas and a quote."
        />
        <div className="mt-14 grid gap-5 lg:grid-cols-[1fr_1.6fr]">
          <div className="grid content-start gap-5 sm:grid-cols-2 lg:grid-cols-1">
            <Reach href={hireHref} icon={<MailIcon />} name="Email" detail={me.email} action="Write" />
            <Reach href={me.github} icon={<GithubIcon />} name="GitHub" detail={me.github.replace("https://", "")} action="Visit" />
            <p className="reveal rounded-2xl border border-dashed border-line p-5 text-sm leading-relaxed text-pretty text-stone sm:col-span-2 lg:col-span-1">
              The form is the quickest way to reach me: it goes straight to my
              inbox, and works in any browser, even inside apps.
            </p>
          </div>
          {/* "Start a project" buttons land here, so the form is on screen straight away.
              The jump target sits outside the card, which slides in as it
              appears, so the slide can't throw off where the page stops. */}
          <div id="contact-form" className="scroll-mt-6">
            <div className="reveal rounded-3xl border border-line bg-coal p-6 sm:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The last word before the footer: one more nudge to get in touch. */
export function ClosingCall() {
  return (
    <section
      aria-labelledby="closing-title"
      className="relative isolate overflow-hidden border-t border-line bg-[radial-gradient(ellipse_at_50%_100%,rgb(232_135_58/0.18),transparent_60%)] px-6 py-28 text-center lg:py-40"
    >
      <p className="eyebrow reveal">Your turn</p>
      <h2 id="closing-title" data-split className="mt-8 font-display text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.02] text-balance">
        Got a business?
        <br /> Let&apos;s give it a{" "}
        <em className="relative text-ember">
          great site.
          <Scribble onView />
        </em>
      </h2>
      <p className="reveal mx-auto mt-6 max-w-md text-lg text-pretty text-stone">
        Tell me what you do, and I&apos;ll show you what it could look like.
      </p>
      <div className="reveal mt-10 flex flex-wrap justify-center gap-3">
        <a href="#contact-form" className="btn btn-primary group px-7 py-4 text-base">
          Start a project
          <ArrowUpRightIcon className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
        <a href={hireHref} className="btn btn-ghost px-7 py-4 text-base">
          <MailIcon />
          Email me
        </a>
      </div>
    </section>
  );
}

export function PortfolioFooter() {
  const columns = [
    {
      title: "Pages",
      links: [{ href: "/", label: "Home" }, ...portfolioNav.map((link) => ({ href: `/${link.href}`, label: link.label }))],
    },
    {
      title: "Work",
      links: [
        ...projects.map((project) => ({ href: project.href, label: project.name })),
        ...projects.map((project) => ({ href: `/case-studies/${project.slug}`, label: `${project.name.split(" ")[0]} case study` })),
      ],
    },
  ];
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 pt-16 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1fr] lg:px-10">
        <div>
          <Link href="/" className="inline-flex items-center gap-3" aria-label={`${me.name} — home`}>
            <Mark />
            <span className="flex flex-col leading-tight">
              <span className="font-medium tracking-tight">{me.name}</span>
              <span className="label text-[0.5625rem] text-stone">{me.role}</span>
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-pretty text-stone">
            Fast, animated websites for businesses that want to stand out.
          </p>
          <div className="mt-5 flex gap-2">
            <a href={hireHref} aria-label="Email me" className="grid size-9 place-items-center rounded-full border border-line transition hover:bg-ash">
              <MailIcon />
            </a>
            <a href={me.github} aria-label="My GitHub" className="grid size-9 place-items-center rounded-full border border-line transition hover:bg-ash">
              <GithubIcon />
            </a>
          </div>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-sm font-medium">{column.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm text-stone">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-cream">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div>
          <p className="text-sm font-medium">Connect</p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <span className="block text-stone">Email</span>
              <a href={hireHref} className="inline-flex items-center gap-1 break-all transition hover:text-ember">
                {me.email}
              </a>
            </li>
            <li>
              <span className="block text-stone">GitHub</span>
              <a href={me.github} className="inline-flex items-center gap-1 transition hover:text-ember">
                @{me.github.split("/").pop()}
                <ArrowRightIcon className="-rotate-45 text-xs" />
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-3 border-t border-line px-6 py-6 text-xs text-stone sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <p>
          {copyright}. {me.role}.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/privacy" className="transition hover:text-cream">
            Privacy
          </Link>
          <a href={me.repo} className="inline-flex items-center gap-1.5 transition hover:text-cream">
            <GithubIcon />
            View the source on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
