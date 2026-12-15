"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { GymLogo } from "@/components/gym/ui";
import { RollText } from "@/components/roll-text";
import { gym, gymNav } from "@/data/gym";
import { lockScroll, unlockScroll } from "@/lib/smooth-scroll";

function subscribeToScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

export function GymHeader() {
  const [open, setOpen] = useState(false);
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

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        solid
          ? "border-b border-line bg-ink/85 py-3 backdrop-blur-xl pointer-coarse:bg-ink/95 pointer-coarse:backdrop-blur-none"
          : "border-b border-transparent py-5"
      }`}
    >
      <div data-intro className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <a href="#top" aria-label={`${gym.fullName} — back to top`}>
          <GymLogo />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm font-semibold tracking-wider uppercase">
            {gymNav.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-cream/70 transition-colors hover:text-cream">
                  <RollText>{link.label}</RollText>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a href="#trial" className="btn btn-primary !px-4 !py-2.5 uppercase">
            Free week
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-line text-xl md:hidden"
            aria-expanded={open}
            aria-controls="gym-mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="gym-mobile-nav"
        aria-label="Mobile"
        hidden={!open}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto px-6 pt-10 pb-12 md:hidden"
      >
        <ul className="space-y-1">
          {gymNav.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block border-b border-line py-4 font-display text-5xl uppercase transition-colors hover:text-volt"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a href="#trial" onClick={() => setOpen(false)} className="btn btn-primary mt-10 w-full uppercase">
          Claim a free week
        </a>
      </nav>
    </header>
  );
}
