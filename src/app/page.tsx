import type { Viewport } from "next";
import filmStill from "@/assets/film/studio.jpg";
import { LiquidFilm } from "@/components/liquid-film/liquid-film";
import { PageMotion } from "@/components/page-motion";
import { BeforeAfter } from "@/components/portfolio/before-after";
import { Faq } from "@/components/portfolio/faq";
import { PortfolioHeader } from "@/components/portfolio/header";
import { PortfolioHero, SkillsMarquee } from "@/components/portfolio/hero";
import { Opening } from "@/components/portfolio/opening";
import { Packages } from "@/components/portfolio/packages";
import { Reviews } from "@/components/portfolio/reviews";
import { About, ClosingCall, Contact, PortfolioFooter, Process, Services } from "@/components/portfolio/sections";
import { Studio } from "@/components/portfolio/studio";
import { Work } from "@/components/portfolio/work";

export const viewport: Viewport = {
  themeColor: "#f4ecdd",
};

export default function Portfolio() {
  return (
    <Studio>
      <Opening />
      <PortfolioHeader />
      <main id="main">
        <PortfolioHero />
        <SkillsMarquee />
        <About />
        <Work />
        <Services />
        {/* A dark band in the light page: the film plays the four steps below. */}
        <div className="studio-night">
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
          />
        </div>
        <Process />
        <BeforeAfter />
        <Packages />
        <Reviews />
        <Contact />
        <Faq />
        <ClosingCall />
      </main>
      <PortfolioFooter />
      <PageMotion />
    </Studio>
  );
}
