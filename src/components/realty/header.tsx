"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CloseIcon, HeartIcon, MenuIcon } from "@/components/icons";
import { goTo, search, useSaved } from "@/components/realty/store";
import { RealtyLogo } from "@/components/realty/ui";
import { RollText } from "@/components/roll-text";
import { agency, realtyNav } from "@/data/realty";
import { lockScroll, unlockScroll } from "@/lib/smooth-scroll";

function subscribeToScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

export function RealtyHeader() {
  const [open, setOpen] = useState(false);
  const saved = useSaved();
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 24,
    () => false,
  );

  // Lock page scroll and listen for Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    lockScroll();
    window.addEventListener("keydown", onKey);
    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Over the hero photo the header is light on dark; once the page scrolls
  // (or the menu opens) it turns solid, in the page's own colours.
  const solid = scrolled || open;

  const showSaved = () => {
    setOpen(false);
    search.setFilters({ savedOnly: true });
    goTo("homes");
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid
          ? "border-b border-line bg-ink/90 py-3 text-cream backdrop-blur-xl pointer-coarse:bg-ink/95 pointer-coarse:backdrop-blur-none"
          : "border-b border-transparent py-5 text-white [--roll-color:currentColor]"
      }`}
    >
      <div data-intro className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 lg:px-10">
        <a href="#top" aria-label={`${agency.name} — back to top`}>
          <RealtyLogo onPhoto={!solid} />
        </a>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm font-semibold">
            {realtyNav.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="opacity-75 transition-opacity hover:opacity-100">
                  <RollText>{link.label}</RollText>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={showSaved}
            aria-label={`Saved homes: ${saved.size}`}
            className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
              solid ? "border-line hover:border-cream/40" : "border-white/30 hover:border-white/70"
            }`}
          >
            <HeartIcon className={saved.size ? "fill-current text-thyme" : ""} />
            <span className="hidden sm:inline">Saved</span>
            <span className="tabular-nums">{saved.size}</span>
          </button>
          <a href="#contact" className="btn btn-primary hidden !py-2.5 sm:inline-flex">
            Book a viewing
          </a>
          <button
            type="button"
            className={`grid size-11 place-items-center rounded-full border text-xl lg:hidden ${
              solid ? "border-line" : "border-white/30"
            }`}
            aria-expanded={open}
            aria-controls="realty-mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="realty-mobile-nav"
        aria-label="Mobile"
        hidden={!open}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto px-6 pt-10 pb-12 lg:hidden"
      >
        <ul className="space-y-1">
          {realtyNav.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block border-b border-line py-4 font-display text-5xl transition-colors hover:text-ember"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#contact" onClick={() => setOpen(false)} className="btn btn-primary mt-10 w-full">
          Book a viewing
        </a>
      </nav>
    </header>
  );
}
