import Link from "next/link";
import { GithubIcon } from "@/components/icons";
import { ContactForm } from "@/components/portfolio/contact-form";
import { SectionHeading } from "@/components/ui";
import { copyright, me, services, steps } from "@/data/portfolio";

// Solid blocks of colour, taking turns.
const cardTones = ["bg-ember text-ink", "bg-cream text-ink", "border border-line bg-ash text-cream"];

export function Services() {
  return (
    <section id="services" data-hpin aria-labelledby="services-title" className="overflow-x-clip border-y border-line bg-coal py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading
          id="services-title"
          eyebrow="What I do"
          title={
            <>
              Everything your site <em className="text-ember">needs.</em>
            </>
          }
        >
          From the first sketch to the live site, so you deal with one person
          the whole way.
        </SectionHeading>

        <ul
          data-hpin-track
          className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 hpin:relative hpin:flex hpin:snap-x hpin:snap-mandatory hpin:overflow-x-auto hpin:gap-6"
        >
          {services.map((service, i) => (
            <li
              key={service.title}
              className={`reveal flex min-h-80 flex-col rounded-[2rem] p-8 transition-transform duration-500 pointer-fine:hover:-translate-y-2 lg:p-10 hpin:min-h-[28rem] hpin:w-[clamp(22rem,34vw,30rem)] hpin:shrink-0 hpin:snap-start ${cardTones[i % cardTones.length]}`}
            >
              <p className="font-display text-7xl leading-none tabular-nums hpin:text-8xl" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-auto pt-12 font-display text-3xl leading-tight text-balance">{service.title}</h3>
              <p className="mt-3 leading-relaxed text-pretty opacity-80">{service.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-2 lg:px-10">
        <div>
          <p className="eyebrow reveal">About</p>
          <h2
            id="about-title"
            data-split
            className="mt-4 font-display text-4xl leading-[1.05] text-balance sm:text-5xl"
          >
            Hi, I&apos;m Malik. I sweat the <em className="text-ember">details.</em>
          </h2>
          <div data-scrub className="mt-8 space-y-5 text-xl leading-snug text-pretty text-cream sm:text-2xl">
            <p>
              I care about the things that make a website feel premium: the
              type, the motion, and how it feels under your thumb on a phone.
            </p>
            <p>
              A good site should make people want to visit, book or buy. That&apos;s
              what I design for.
            </p>
          </div>
        </div>

        <div>
          <p className="eyebrow reveal">How it works</p>
          <ol className="mt-6 space-y-4">
            {steps.map((step, i) => (
              <li
                key={step.title}
                data-spotlight
                className="reveal flex gap-5 rounded-2xl border border-line bg-coal p-6 transition-colors duration-500"
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-ember/15 font-display text-lg text-ember"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display text-xl">{step.title}</h3>
                  <p className="mt-1 text-pretty text-stone">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden border-t border-line py-24 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -z-10 size-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/15 blur-[130px]"
      />
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:px-10">
        <div className="text-center lg:text-left">
          <p className="eyebrow reveal">Contact</p>
          <h2
            id="contact-title"
            data-split
            className="mt-4 font-display text-5xl leading-[1.02] text-balance sm:text-6xl"
          >
            Have a project <em className="text-ember">in mind?</em>
          </h2>
          <p className="reveal mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty text-stone lg:mx-0">
            Tell me a little about your business and what you need, and I&apos;ll
            get back to you with ideas and a quote.
          </p>
        </div>
        {/* "Hire me" buttons land here, so the form is on screen straight away.
            The jump target sits outside the card, which slides in as it
            appears, so the slide can't throw off where the page stops. */}
        <div id="contact-form" className="scroll-mt-4">
          <div className="reveal rounded-[2rem] border border-line bg-coal/90 p-6 sm:p-10">
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

export function PortfolioFooter() {
  return (
    <footer className="overflow-hidden border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-10 text-sm text-stone md:flex-row md:items-center md:justify-between lg:px-10">
        <p>
          {copyright} · {me.role}
        </p>
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href="/privacy" className="transition hover:text-cream">
            Privacy
          </Link>
          <a href={me.repo} className="inline-flex items-center gap-2 transition hover:text-cream">
            <GithubIcon className="text-lg" />
            View the source on GitHub
          </a>
        </div>
      </div>
      {/* A big, quiet sign-off. Decorative, so screen readers skip it. */}
      <p
        aria-hidden="true"
        data-wordmark
        className="-mb-[2vw] text-center font-display text-[12.6vw] leading-none tracking-tight whitespace-nowrap text-cream/[0.07] select-none"
      >
        {me.name}
      </p>
    </footer>
  );
}
