import type { Metadata } from "next";
import filmStill from "@/assets/film/home.jpg";
import livingBright from "@/assets/realty/living-bright.jpg";
import { LiquidFilm } from "@/components/liquid-film/liquid-film";
import { MadeBy } from "@/components/made-by";
import { PageMotion } from "@/components/page-motion";
import { Agents, SellBand } from "@/components/realty/agents";
import { Contact } from "@/components/realty/contact";
import { DoorScene } from "@/components/realty/door-scene";
import { FeaturedHome } from "@/components/realty/featured";
import { RealtyFooter } from "@/components/realty/footer";
import { RealtyHeader } from "@/components/realty/header";
import { RealtyHero } from "@/components/realty/hero";
import { Listings } from "@/components/realty/listings";
import { MortgageCalculator } from "@/components/realty/mortgage";
import { AreaWords, Neighborhoods } from "@/components/realty/neighborhoods";
import { agency, agents, AREA_ORDER, areas } from "@/data/realty";
import { DAY_KEYS, DAY_NAMES } from "@/lib/hours";
import { siteUrl } from "@/lib/site-url";

const path = "/work/marlow-reed";
const title = `${agency.name} — ${agency.tagline}`;

// The agency is its own brand, so it doesn't use the portfolio's title
// template. Its icon and preview image sit beside this file.
export const metadata: Metadata = {
  title: { absolute: title },
  description: agency.description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    siteName: agency.name,
    title,
    description: agency.description,
    url: path,
  },
};

/** Structured data so search engines understand this is a real estate agent. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "RealEstateAgent",
  name: agency.name,
  description: agency.description,
  url: `${siteUrl}${path}`,
  telephone: agency.phone,
  email: agency.email,
  foundingDate: String(agency.founded),
  areaServed: AREA_ORDER.map((id) => ({ "@type": "Place", name: `${areas[id].name}, San Diego` })),
  employee: Object.values(agents).map((a) => ({ "@type": "Person", name: a.name, jobTitle: a.role })),
  address: {
    "@type": "PostalAddress",
    streetAddress: agency.address.street,
    addressLocality: agency.address.city,
    addressRegion: agency.address.region,
    postalCode: agency.address.postalCode,
    addressCountry: agency.address.country,
  },
  openingHoursSpecification: DAY_KEYS.flatMap((day) =>
    agency.hours[day].map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`,
      opens: s.open,
      closes: s.close,
    })),
  ),
};

export default function MarlowReed() {
  return (
    <>
      <RealtyHeader />
      <main id="main">
        <RealtyHero />
        <LiquidFilm
          id="film"
          scene="home"
          eyebrow="Ground to home"
          title={
            <>
              From the ground <em className="text-ember">up.</em>
            </>
          }
          steps={["Ground", "Frame", "Build", "Home"]}
          cta={{ href: "#homes", label: "Browse homes" }}
          poster={filmStill}
        />
        <Listings />
        <FeaturedHome />
        <Neighborhoods />
        <AreaWords />
        <MortgageCalculator />
        <DoorScene image={livingBright} words={["Welcome", "home."]} />
        <Agents />
        <SellBand />
        <Contact />
      </main>
      <RealtyFooter />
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
