"use client";

import { useEffect, useRef, useState } from "react";
import { scrollToElement } from "@/lib/smooth-scroll";

const RING = 2 * Math.PI * 20;

/**
 * A round button in the corner that takes you back up, with a ring around it
 * that fills as you read down the page. It shows once you're a screen down.
 */
export function BackToTop() {
  const [shown, setShown] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let raf = 0;
    let last = -1;
    // How far the page scrolls, measured only when its size changes: reading
    // it on every scroll frame would make the browser lay the page out again.
    let max = 0;
    let screen = window.innerHeight;
    const measure = () => {
      screen = window.innerHeight;
      max = document.documentElement.scrollHeight - screen;
    };
    measure();
    const sized = new ResizeObserver(() => {
      measure();
      onScroll();
    });
    sized.observe(document.body);
    const update = () => {
      raf = 0;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      // Redraw the ring only when it has moved by a visible amount.
      const step = Math.round(progress * 200);
      if (step !== last) {
        last = step;
        ringRef.current?.setAttribute(
          "stroke-dashoffset",
          String(RING * (1 - step / 200)),
        );
      }
      setShown(window.scrollY > screen * 0.8);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      sized.disconnect();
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
      className={`fixed right-4 bottom-4 z-40 grid size-12 place-items-center rounded-full border border-line bg-coal/90 text-cream shadow-[0_8px_24px_-12px_rgb(0_0_0/0.35)] transition duration-500 hover:-translate-y-0.5 sm:right-6 sm:bottom-6 ${
        shown ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          ref={ringRef}
          cx="24"
          cy="24"
          r="20"
          fill="none"
          stroke="var(--color-ember)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={RING}
          strokeDashoffset={RING}
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
      >
        <path
          d="M12 19V5M6 11l6-6 6 6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
