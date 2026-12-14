import type { Metadata } from "next";
import filmStill from "@/assets/film/forge.jpg";
import spaceRacks from "@/assets/gym/space-racks.jpg";
import { GymApp } from "@/components/gym/app";
import { GymClasses } from "@/components/gym/classes";
import { GymCoaching, GymTestimonials } from "@/components/gym/coaching";
import { GymHeader } from "@/components/gym/header";
import { GymHero, GymMarquee } from "@/components/gym/hero";
import { GymPricing } from "@/components/gym/pricing";
import { GymPlanFinder } from "@/components/gym/plan-finder";
import { GymTimetable } from "@/components/gym/timetable";
import { GymTrial } from "@/components/gym/trial";
import { GymWords } from "@/components/gym/words";
import { GymFooter, GymVisit } from "@/components/gym/visit";
import { ExpandScene } from "@/components/expand-scene";
import { LiquidFilm } from "@/components/liquid-film/liquid-film";
import { MadeBy } from "@/components/made-by";
import { PageMotion } from "@/components/page-motion";
import { gym, plans } from "@/data/gym";
import { DAY_KEYS, DAY_NAMES } from "@/lib/hours";
import { siteUrl } from "@/lib/site-url";

const path = "/work/volt";
const title = `${gym.fullName} — ${gym.tagline} in ${gym.address.city}`;

// The gym is its own brand, so it doesn't use the portfolio's title
// template. Its icon and preview image sit beside this file.
export const metadata: Metadata = {
  title: { absolute: title },
  description: gym.description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    siteName: gym.fullName,
    title,
    description: gym.description,
    url: path,
  },
};

/** Structured data so search engines understand this is a gym. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ExerciseGym",
  name: gym.fullName,
  description: gym.description,
  url: `${siteUrl}${path}`,
  telephone: gym.phone,
  email: gym.email,
  priceRange: `$${Math.min(...plans.map((p) => p.monthly))}–$${Math.max(...plans.map((p) => p.monthly))} a month`,
  address: {
    "@type": "PostalAddress",
    streetAddress: gym.address.street,
    addressLocality: gym.address.city,
    addressRegion: gym.address.region,
    postalCode: gym.address.postalCode,
    addressCountry: gym.address.country,
  },
  openingHoursSpecification: DAY_KEYS.flatMap((day) =>
    gym.hours[day].map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`,
      opens: s.open,
      closes: s.close,
    })),
  ),
};

export default function Volt() {
  return (
    <>
      <GymHeader />
      <main id="main">
        <GymHero />
        <LiquidFilm
          id="film"
          scene="forge"
          eyebrow="Raw to ready"
          title={
            <>
              Forged, <em className="text-ember">not born.</em>
            </>
          }
          steps={["Raw", "Shape", "Forge", "Lift"]}
          cta={{ href: "#trial", label: "Start your free trial" }}
          poster={filmStill}
        />
        <GymMarquee />
        <GymClasses />
        <GymTimetable />
        <ExpandScene image={spaceRacks} words={["No", "excuses."]} />
        <GymCoaching />
        <GymTestimonials />
        <GymApp />
        <GymWords />
        <GymPricing />
        <GymPlanFinder />
        <GymTrial />
        <GymVisit />
      </main>
      <GymFooter />
      <MadeBy />
      <PageMotion />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
