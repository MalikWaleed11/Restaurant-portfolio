"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";
import { curtainFor, pageChange } from "@/lib/curtain";
import { gsap, MOTION_OK } from "@/lib/gsap";

/**
 * A curtain between pages. Following a link to another page of the site, a
 * band in the destination's accent colour sweeps up, then a curtain in its
 * background colour with its name. The page changes underneath, and the
 * curtain lifts away to reveal it, with the new page's intro playing as it
 * does (see `html[data-curtain]` in globals.css).
 *
 * It only steps in for plain clicks on links to another page: new tabs,
 * links to a section, other sites and the browser's back button work as
 * usual, and visitors who prefer reduced motion get plain page changes.
 */
export function PageCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const accent = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const eyebrow = useRef<HTMLParagraphElement>(null);
  const title = useRef<HTMLParagraphElement>(null);
  // "covering" while it sweeps in, "waiting" once the new page is on its way.
  const phase = useRef<"idle" | "covering" | "waiting" | "lifting">("idle");
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const fallback = useRef(0);

  const lift = useEffectEvent(() => {
    if (phase.current !== "waiting") return;
    phase.current = "lifting";
    clearTimeout(fallback.current);
    delete document.documentElement.dataset.curtain;
    timeline.current?.kill();
    timeline.current = gsap
      .timeline({
        onComplete: () => {
          phase.current = "idle";
          gsap.set(root.current, { visibility: "hidden" });
        },
      })
      .to([eyebrow.current, title.current], { yPercent: -40, opacity: 0, duration: 0.35, ease: "power2.in", stagger: 0.04 })
      .to(
        paper.current,
        { yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 14vh 14vh", duration: 0.85, ease: "power4.inOut" },
        0.12,
      )
      .to(
        accent.current,
        { yPercent: -100, borderRadius: "0 0 50% 50% / 0 0 14vh 14vh", duration: 0.85, ease: "power4.inOut" },
        0.2,
      );
  });

  // The new page has rendered: give it a frame to paint, then lift.
  useEffect(() => {
    if (phase.current !== "waiting") return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => lift());
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const to = pageChange(link.href, location.href);
      if (!to || !window.matchMedia(MOTION_OK).matches) return;

      // Next's <Link> steps aside for a click that's already handled.
      e.preventDefault();
      if (phase.current !== "idle") return;
      phase.current = "covering";
      router.prefetch(to);

      const curtain = curtainFor(new URL(to, location.href).pathname);
      eyebrow.current!.textContent = curtain.eyebrow;
      title.current!.textContent = curtain.title;
      gsap.set(paper.current, { backgroundColor: curtain.paper, color: curtain.text });
      gsap.set(accent.current, { backgroundColor: curtain.accent });

      timeline.current?.kill();
      timeline.current = gsap
        .timeline()
        .set(root.current, { visibility: "visible" })
        .fromTo(
          accent.current,
          { yPercent: 100, borderRadius: "50% 50% 0 0 / 14vh 14vh 0 0" },
          { yPercent: 0, borderRadius: "0", duration: 0.7, ease: "power4.inOut" },
        )
        .fromTo(
          paper.current,
          { yPercent: 100, borderRadius: "50% 50% 0 0 / 14vh 14vh 0 0" },
          { yPercent: 0, borderRadius: "0", duration: 0.7, ease: "power4.inOut" },
          0.1,
        )
        .fromTo(
          [eyebrow.current, title.current],
          { yPercent: 60, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.55, ease: "power3.out", stagger: 0.06 },
          0.42,
        )
        .call(() => {
          phase.current = "waiting";
          document.documentElement.dataset.curtain = "";
          router.push(to);
          // If the page is slow to arrive, don't leave the visitor staring at
          // a curtain: lift it, and the page will swap in when it's ready.
          fallback.current = window.setTimeout(() => lift(), 6000);
        });
    };

    // Capture, so this runs before <Link>'s own click handler.
    document.addEventListener("click", onClick, true);
    // The browser's back and forward buttons skip the curtain; if one is
    // pressed mid-sweep, lift it.
    const onPop = () => {
      if (phase.current === "covering") phase.current = "waiting";
      lift();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      clearTimeout(fallback.current);
      timeline.current?.kill();
      delete document.documentElement.dataset.curtain;
    };
  }, [router]);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-auto invisible fixed inset-0 z-[90]"
    >
      <div ref={accent} className="absolute inset-0" />
      <div ref={paper} className="absolute inset-0 grid place-items-center px-6 text-center">
        <div className="overflow-hidden py-2">
          <p ref={eyebrow} className="text-xs font-semibold tracking-[0.35em] uppercase opacity-70" />
          <p ref={title} className="mt-4 font-display text-[clamp(2.75rem,8vw,6.5rem)] leading-none font-light tracking-tight text-balance" />
        </div>
      </div>
    </div>
  );
}
