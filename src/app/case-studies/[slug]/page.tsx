import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { PageMotion } from "@/components/page-motion";
import {
  AtAGlance,
  Brief,
  Build,
  CaseStudyHero,
  Design,
  Features,
  NextStudy,
  SpeedScores,
} from "@/components/portfolio/case-study";
import { PortfolioHeader } from "@/components/portfolio/header";
import { Studio } from "@/components/portfolio/studio";
import { Contact, PortfolioFooter } from "@/components/portfolio/sections";
import { caseStudies, findCaseStudy } from "@/data/case-studies";
import { projects } from "@/data/portfolio";

/** One page per project. Any other address is a 404. */
export const viewport: Viewport = {
  themeColor: "#f4ecdd",
};

export function generateStaticParams() {
  return caseStudies.map(({ slug }) => ({ slug }));
}

/** The project, its story, and the project after it (the last leads back to the first). */
function load(slug: string) {
  const index = projects.findIndex((p) => p.slug === slug);
  const study = findCaseStudy(slug);
  if (index === -1 || !study) notFound();
  return { project: projects[index], study, next: projects[(index + 1) % projects.length] };
}

export async function generateMetadata({ params }: PageProps<"/case-studies/[slug]">): Promise<Metadata> {
  const { project, study } = load((await params).slug);
  const path = `/case-studies/${project.slug}`;
  const title = `${project.name} case study`;
  const { desktop, desktopAlt } = project.media;
  return {
    title,
    description: study.headline,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title,
      description: study.headline,
      url: path,
      images: [{ url: desktop.src, width: desktop.width, height: desktop.height, alt: desktopAlt }],
    },
  };
}

export default async function CaseStudyPage({ params }: PageProps<"/case-studies/[slug]">) {
  const { project, study, next } = load((await params).slug);
  return (
    <Studio>
      <PortfolioHeader onHome={false} />
      <main id="main">
        <CaseStudyHero project={project} study={study} />
        <AtAGlance project={project} study={study} />
        <Brief study={study} />
        <Features study={study} />
        <Design study={study} />
        <Build project={project} study={study} />
        {study.scores && <SpeedScores project={project} scores={study.scores} />}
        <NextStudy project={next} />
        <Contact />
      </main>
      <PortfolioFooter />
      <PageMotion />
    </Studio>
  );
}
