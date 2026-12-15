import type { Metadata } from "next";
import filmStill from "@/assets/film/hearth.jpg";
import sharedPlates from "@/assets/images/shared-plates.jpg";
import { Chef } from "@/components/chef";
import { Cloche } from "@/components/cloche";
import { Gallery } from "@/components/gallery";
import { HearthWords } from "@/components/hearth-words";
import { Hero, Marquee } from "@/components/hero";
import { ExpandScene } from "@/components/expand-scene";
import { LiquidFilm } from "@/components/liquid-film/liquid-film";
import { MadeBy } from "@/components/made-by";
import { MenuSection } from "@/components/menu-section";
import { OrderBar } from "@/components/order/order-bar";
import { OrderPanel } from "@/components/order/order-panel";
import { PageMotion } from "@/components/page-motion";
import { PrivateDining } from "@/components/private-dining";
import { Reservation } from "@/components/reservation";
import { SignatureDishes } from "@/components/signature-dishes";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TastingMenu } from "@/components/tasting-menu";
import { Story } from "@/components/story";
import { Testimonials } from "@/components/testimonials";
import { Visit } from "@/components/visit";
import { site } from "@/data/site";
import { DAY_KEYS, DAY_NAMES } from "@/lib/hours";
import { siteUrl } from "@/lib/site-url";

const path = "/work/cinder-sorrel";
const title = `${site.name} — ${site.tagline}`;

// The restaurant is its own brand, so it doesn't use the portfolio's title
// template. Its icon and preview image sit beside this file.
export const metadata: Metadata = {
  title: { absolute: title },
  description: site.description,
  alternates: { canonical: path },
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description: site.description,
    url: path,
  },
};

/** Structured data so search engines understand this is a restaurant. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: site.name,
  description: site.description,
  url: `${siteUrl}${path}`,
  telephone: site.phone,
  email: site.email,
  servesCuisine: ["Modern American", "Wood-fired"],
  priceRange: "$$$",
  acceptsReservations: true,
  address: {
    "@type": "PostalAddress",
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  openingHoursSpecification: DAY_KEYS.flatMap((day) =>
    site.hours[day].map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[day]}`,
      opens: s.open,
      closes: s.close,
    })),
  ),
};

export default function CinderAndSorrel() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <LiquidFilm
          id="film"
          scene="hearth"
          eyebrow="Fire to table"
          title={
            <>
              Born of <em className="text-ember">fire.</em>
            </>
          }
          steps={["Fire", "Shape", "Plate", "Serve"]}
          cta={{ href: "#reserve", label: "Book a table" }}
          poster={filmStill}
        />
        <Marquee />
        <Story />
        <Cloche />
        <SignatureDishes />
        <MenuSection />
        <HearthWords />
        <Chef />
        <TastingMenu />
        <Gallery />
        <PrivateDining />
        <Testimonials />
        <ExpandScene image={sharedPlates} words={["Come", "hungry."]} />
        <Reservation />
        <Visit />
      </main>
      <SiteFooter />
      <MadeBy />
      <OrderBar />
      <OrderPanel />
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
