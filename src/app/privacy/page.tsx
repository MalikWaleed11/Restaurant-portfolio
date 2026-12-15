import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeftIcon } from "@/components/icons";
import { PageMotion } from "@/components/page-motion";
import { PortfolioHeader } from "@/components/portfolio/header";
import { Studio } from "@/components/portfolio/studio";
import { PortfolioFooter } from "@/components/portfolio/sections";
import { RisingTitle } from "@/components/rising-words";
import { me } from "@/data/portfolio";

/** When this policy last changed. Update it with every change to the text. */
const UPDATED = "2026-12-15";

const updatedLabel = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(UPDATED));

const description =
  "What this site collects, why, which services handle it, and how to see or delete your details.";

export const viewport: Viewport = {
  themeColor: "#f4f2ed",
};

export const metadata: Metadata = {
  title: "Privacy policy",
  description,
  alternates: { canonical: "/privacy" },
};

const link = "text-cream underline decoration-ember underline-offset-4 transition hover:text-ember";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-10 sm:py-12">
      <h2 id={id} className="font-display text-2xl leading-tight sm:text-3xl">
        {title}
      </h2>
      <div className="mt-5 flex flex-col gap-4 leading-relaxed text-pretty text-stone">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  const email = (
    <a href={`mailto:${me.email}?subject=${encodeURIComponent("My details")}`} className={`${link} break-all`}>
      {me.email}
    </a>
  );

  return (
    <Studio>
      <PortfolioHeader onHome={false} formHere={false} />
      <main id="main" className="relative isolate overflow-hidden pt-28 pb-24 lg:pt-36 lg:pb-32">
        <div
          aria-hidden="true"
          className="absolute top-0 left-[70%] -z-10 size-[40rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/15 blur-[140px]"
        />
        <div className="mx-auto max-w-3xl px-6 lg:px-10">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-stone transition hover:text-cream">
            <ChevronLeftIcon />
            Home
          </Link>
          <p className="eyebrow mt-10">Privacy</p>
          <RisingTitle className="mt-5 font-display text-[clamp(2.75rem,7vw,5rem)] leading-[1] tracking-tight text-balance">
            Privacy policy
          </RisingTitle>
          <p className="mt-6 text-lg leading-relaxed text-pretty text-stone sm:text-xl">
            What this site collects, why, and how to have it deleted. Short, and in plain English.
          </p>
          <p className="mt-4 text-sm text-stone">
            Last updated <time dateTime={UPDATED}>{updatedLabel}</time>
          </p>

          <div className="mt-12">
            <Section id="collect" title="What I collect, and why">
              <p>
                <strong className="font-semibold text-cream">The contact form.</strong> Your name, your email,
                your phone number if you add one, and what you tell me about your project. It&apos;s emailed to me
                so I can reply about your project. The site itself doesn&apos;t keep a copy.
              </p>
              <p>
                <strong className="font-semibold text-cream">Reviews.</strong> Your name, your role or business if
                you add it, your email, your star rating and your review. They&apos;re saved in a database, and a
                review only appears on the site once I&apos;ve read and approved it. Your email is never shown: I
                only use it to reply to you about your review.
              </p>
              <p>
                That&apos;s all. This site doesn&apos;t use cookies, analytics or ads, and doesn&apos;t track you.
              </p>
            </Section>

            <Section id="demos" title="The demo sites">
              <p>
                The restaurant, gym and real estate sites are demos. Their forms (bookings, pickup orders, the
                newsletter, free-week passes and viewing requests) don&apos;t send or store anything: they check
                what you type, show you what would happen, and forget it.
              </p>
              <p>
                Two demos remember things in your own browser, and nowhere else: the restaurant&apos;s pickup bag
                and the real estate site&apos;s saved homes. Clearing this site&apos;s data in your browser removes
                them.
              </p>
            </Section>

            <Section id="services" title="Who handles it">
              <ul className="flex flex-col gap-3">
                <li>
                  <strong className="font-semibold text-cream">Resend</strong> sends the contact form and review
                  emails to my inbox. (
                  <a href="https://resend.com/legal/privacy-policy" className={link}>
                    Resend&apos;s privacy policy
                  </a>
                  )
                </li>
                <li>
                  <strong className="font-semibold text-cream">Vercel</strong> hosts the site. Like any web host,
                  it handles technical details such as your IP address to deliver pages and keep the site safe. (
                  <a href="https://vercel.com/legal/privacy-notice" className={link}>
                    Vercel&apos;s privacy notice
                  </a>
                  )
                </li>
                <li>
                  <strong className="font-semibold text-cream">Neon</strong> runs the database that stores reviews,
                  in the United States. (
                  <a href="https://neon.com/privacy-policy" className={link}>
                    Neon&apos;s privacy policy
                  </a>
                  )
                </li>
              </ul>
              <p>
                I never sell your details or share them with anyone else. These services only handle them to do
                their part in running this site.
              </p>
            </Section>

            <Section id="your-details" title="Seeing or deleting your details">
              <p>
                Email me at {email} and I&apos;ll tell you what I have about you, correct it, or delete it.
              </p>
              <p>
                Deleting means your messages go from my inbox, and your review from the site and the database,
                completely.
              </p>
            </Section>

            <Section id="changes" title="Changes">
              <p>If this policy changes, I&apos;ll update this page and the date at the top.</p>
            </Section>
          </div>
        </div>
      </main>
      <PortfolioFooter />
      <PageMotion />
    </Studio>
  );
}
