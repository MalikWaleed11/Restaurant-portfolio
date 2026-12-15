"use client";

import { useEffect, useState } from "react";
import { scrollToElement } from "@/lib/smooth-scroll";

/**
 * A round button in the corner that takes you back up. It shows once you're
 * most of a screen down. (How far down the page you are is the thin bar
 * along the top.)
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setShown(window.scrollY > window.innerHeight * 0.8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const up = () => {
    const top = document.getElementById("top") ?? document.body;
    scrollToElement(top);
  };

  return (
    <button
      type="button"
      onClick={up}
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      className={`fixed right-4 bottom-4 z-40 grid size-12 place-items-center rounded-full bg-cream text-ink shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)] transition duration-500 hover:-translate-y-0.5 hover:bg-ember sm:right-6 sm:bottom-6 ${
        shown ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M12 19V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
