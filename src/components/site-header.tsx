"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CloseIcon, MenuIcon } from "@/components/icons";
import { RollText } from "@/components/roll-text";
import { Logo } from "@/components/ui";
import { navLinks, site } from "@/data/site";
import { lockScroll, unlockScroll } from "@/lib/smooth-scroll";

function subscribeToScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

/** Highlights the nav link for whichever section is in the middle of the screen. */
function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

const sectionIds = navLinks.map((link) => link.href.slice(1));

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 24,
    () => false,
  );
  const active = useActiveSection(sectionIds);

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
          : "border-b border-transparent py-6"
      }`}
    >
      <div data-intro className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-10">
        <a href="#top" aria-label={`${site.name} — back to top`}>
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8 text-sm">
            {navLinks.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={isActive ? "location" : undefined}
                    className={`relative py-1 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-ember after:transition-transform after:duration-300 hover:text-cream ${
                      isActive
                        ? "text-cream after:scale-x-100"
                        : "text-cream/70 after:scale-x-0"
                    }`}
                  >
                    <RollText>{link.label}</RollText>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a href="#reserve" className="btn btn-primary hidden !px-5 !py-2.5 sm:inline-flex">
            Book a table
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-line text-xl md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Mobile"
        hidden={!open}
        className="h-[calc(100dvh-4.5rem)] overflow-y-auto px-6 pt-10 pb-12 md:hidden"
      >
        <ul className="space-y-2">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="block border-b border-line py-4 font-display text-4xl"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#reserve"
          onClick={() => setOpen(false)}
          className="btn btn-primary mt-10 w-full"
        >
          Book a table
        </a>
      </nav>
    </header>
  );
}
