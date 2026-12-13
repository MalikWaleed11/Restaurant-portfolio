import { PageMotion } from "@/components/page-motion";
import { PortfolioHeader } from "@/components/portfolio/header";
import { PortfolioHero, SkillsMarquee } from "@/components/portfolio/hero";
import { Faq } from "@/components/portfolio/faq";
import { Packages } from "@/components/portfolio/packages";
import { Reviews } from "@/components/portfolio/reviews";
import { About, Contact, PortfolioFooter, Services } from "@/components/portfolio/sections";
import { Work } from "@/components/portfolio/work";

export default function Portfolio() {
  return (
    <>
      <PortfolioHeader />
      <main id="main">
        <PortfolioHero />
        <SkillsMarquee />
        <Work />
        <Services />
        <Packages />
        <About />
        <Reviews />
        <Faq />
        <Contact />
      </main>
      <PortfolioFooter />
      <PageMotion />
    </>
  );
}
