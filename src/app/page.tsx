import filmStill from "@/assets/film/studio.jpg";
import portfolioShot from "@/assets/portfolio/portfolio-desktop.jpg";
import { LiquidFilm } from "@/components/liquid-film/liquid-film";
import { PageMotion } from "@/components/page-motion";
import { BeforeAfter } from "@/components/portfolio/before-after";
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
        <LiquidFilm
          id="film"
          scene="studio"
          eyebrow="From idea to launch"
          title={
            <>
              Ideas, <em className="text-ember">made solid.</em>
            </>
          }
          steps={["Idea", "Shape", "Build", "Launch"]}
          cta={{ href: "#contact-form", label: "Start your project" }}
          poster={filmStill}
          screen={portfolioShot}
        />
        <SkillsMarquee />
        <Work />
        <BeforeAfter />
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
