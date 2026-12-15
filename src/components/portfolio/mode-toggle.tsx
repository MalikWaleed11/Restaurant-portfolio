"use client";

import { useSyncExternalStore } from "react";

const KEY = "portfolio-mode";
const PAPER = "#f4ecdd";
const NIGHT = "#0f0d0b";

/** Follows the mode on <html> (set before the page paints, and by the toggle). */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
  return () => observer.disconnect();
}
const isDark = () => document.documentElement.dataset.mode === "dark";

/** Switches the portfolio between light and dark, and remembers the choice. */
export function ModeToggle({ className = "" }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const toggle = () => {
    const next = !dark;
    const root = document.documentElement;
    if (next) root.dataset.mode = "dark";
    else delete root.dataset.mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next ? NIGHT : PAPER);
    try {
      localStorage.setItem(KEY, next ? "dark" : "light");
    } catch {
      // Private browsing can refuse storage: the switch still works for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light" : "Switch to dark"}
      className={`grid size-10 shrink-0 place-items-center rounded-full border border-line text-cream transition hover:bg-ash ${className}`}
    >
      {dark ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6}>
          <path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6}>
          <circle cx="12" cy="12" r="3.6" />
          <path
            d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  );
}
