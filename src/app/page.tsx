import { PageMotion } from "@/components/page-motion";
import { PortfolioHeader } from "@/components/portfolio/header";
import { PortfolioHero, SkillsMarquee } from "@/components/portfolio/hero";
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
        <About />
        <Contact />
      </main>
      <PortfolioFooter />
      <PageMotion />
    </>
  );
}
