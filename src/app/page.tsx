import { Chef } from "@/components/chef";
import { Gallery } from "@/components/gallery";
import { Hero, Marquee } from "@/components/hero";
import { MenuSection } from "@/components/menu-section";
import { PageMotion } from "@/components/page-motion";
import { PrivateDining } from "@/components/private-dining";
import { Reservation } from "@/components/reservation";
import { SignatureDishes } from "@/components/signature-dishes";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Story } from "@/components/story";
import { Testimonials } from "@/components/testimonials";
import { Visit } from "@/components/visit";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <Hero />
        <Marquee />
        <Story />
        <SignatureDishes />
        <MenuSection />
        <Chef />
        <Gallery />
        <PrivateDining />
        <Testimonials />
        <Reservation />
        <Visit />
      </main>
      <SiteFooter />
      <PageMotion />
    </>
  );
}
