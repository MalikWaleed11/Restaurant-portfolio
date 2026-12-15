import type { ReactNode } from "react";
import { BackToTop } from "./back-to-top";

/**
 * Before the page paints, switch to dark if the visitor chose it last time
 * (the toggle in the header saves it), so it never flashes light first.
 */
const remembered = `try{if(localStorage.getItem("portfolio-mode")==="dark")document.documentElement.dataset.mode="dark"}catch(e){}`;

/**
 * The portfolio's look: cream paper with near-black type, or dark if the
 * visitor switches (see .theme-studio in globals.css). Wraps the homepage,
 * the case studies and the privacy page.
 */
export function Studio({ children }: { children: ReactNode }) {
  return (
    <div className="theme-studio min-h-screen bg-ink font-sans text-cream antialiased">
      <script dangerouslySetInnerHTML={{ __html: remembered }} />
      {children}
      <BackToTop />
    </div>
  );
}
