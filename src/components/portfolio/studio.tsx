import { Geist_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { BackToTop } from "./back-to-top";

// Small mono capitals for labels, numbers and tags (see .label in globals.css).
const mono = Geist_Mono({
  variable: "--font-studio-mono",
  subsets: ["latin"],
});

/**
 * Before the page paints, switch to dark if the visitor chose it last time
 * (the toggle in the header saves it), so it never flashes light first.
 */
const remembered = `try{if(localStorage.getItem("portfolio-mode")==="dark")document.documentElement.dataset.mode="dark"}catch(e){}`;

/**
 * The portfolio's look: light paper with near-black type, or dark if the
 * visitor switches (see .theme-studio in globals.css). Wraps the homepage,
 * the case studies and the privacy page.
 */
export function Studio({ children }: { children: ReactNode }) {
  return (
    <div className={`${mono.variable} theme-studio min-h-screen bg-ink font-sans text-cream antialiased`}>
      <script dangerouslySetInnerHTML={{ __html: remembered }} />
      {children}
      <BackToTop />
    </div>
  );
}
