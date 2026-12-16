import type { CSSProperties } from "react";
import { me } from "@/data/portfolio";
import { OpeningCleanup } from "./opening-cleanup";

/**
 * Decides, before the page paints, whether the opening plays: once per visit
 * (until the tab is closed), not when arriving at a section of the page (a
 * link to #contact, say), and not for visitors who prefer reduced motion.
 * Once it has played, `data-opening` says "done", which hides it (the page's
 * own intro keeps waiting on it until the visitor leaves the homepage).
 */
const decide = `try{var d=document.documentElement,k="portfolio-opening";if(!sessionStorage.getItem(k)&&!location.hash&&matchMedia("(prefers-reduced-motion: no-preference)").matches){sessionStorage.setItem(k,"1");d.dataset.opening="play";setTimeout(function(){d.dataset.opening="done"},2800)}}catch(e){}`;

/**
 * The homepage's opening: on a dark screen my name builds itself letter by
 * letter while a line fills and a counter runs to 100, then the screen splits
 * and opens like a curtain onto the page, which settles into place.
 *
 * It's plain CSS (see `.opening` in globals.css), so it plays from the first
 * frame without waiting for JavaScript. The page underneath is drawn
 * straight away (only covered), so it doesn't make the page any slower to
 * appear. It's decoration: screen readers skip it, and it never blocks a tap.
 */
export function Opening() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: decide }} />
      <OpeningCleanup />
      <div aria-hidden="true" className="opening">
        <div className="opening-half opening-top" />
        <div className="opening-half opening-bottom" />
        <div className="opening-stage">
          <p className="opening-name">
            {[...me.name].map((char, i) => (
              <span key={i} className="opening-mask">
                <span className="opening-char" style={{ "--i": i } as CSSProperties}>
                  {char === " " ? "\u00a0" : char}
                </span>
              </span>
            ))}
          </p>
          <div className="opening-meta">
            <span>{me.role}</span>
            <span className="opening-count" />
          </div>
          <div className="opening-bar" />
        </div>
      </div>
    </>
  );
}
