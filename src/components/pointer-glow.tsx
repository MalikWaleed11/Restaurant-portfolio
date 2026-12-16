"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const THEMES = ".theme-studio, .theme-cinder, .theme-volt, .theme-marlow";
const BUTTONS = ".btn, [data-magnetic]";
/** A button's CSS transition, minus transform, so it doesn't drag behind GSAP. */
const NO_TRANSFORM = "color, background-color, border-color, box-shadow, opacity, translate, scale";

/**
 * Light that follows you round the page. With a mouse, a big soft glow in the
 * accent colour of the site underneath trails the pointer. On a touch screen,
 * a glow blooms where a finger taps, and buttons press in under the finger
 * and spring back.
 *
 * It only moves and fades (transform and opacity), so it costs next to
 * nothing, and it's off for visitors who prefer reduced motion. Decoration,
 * so screen readers skip it.
 */
export function PointerGlow() {
  const glowRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = glowRef.current!;
    const tap = tapRef.current!;
    // Its colour comes from the site under the pointer, so each project
    // glows in its own accent. Only looked up when that site changes.
    const sites = new WeakMap<HTMLElement, Element | null>();
    const tint = (el: HTMLElement, over: Element) => {
      const site = over.closest(THEMES);
      if (sites.has(el) && sites.get(el) === site) return;
      sites.set(el, site);
      const accent = getComputedStyle(site ?? document.body).getPropertyValue("--color-ember").trim();
      el.style.setProperty("--glow", accent || "#e8873a");
    };

    const mm = gsap.matchMedia();

    mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
      const x = gsap.quickTo(glow, "x", { duration: 1.1, ease: "power3" });
      const y = gsap.quickTo(glow, "y", { duration: 1.1, ease: "power3" });
      let shown = false;
      const show = (visible: boolean) => {
        if (visible === shown) return;
        shown = visible;
        gsap.to(glow, { autoAlpha: visible ? 1 : 0, duration: 0.6, overwrite: "auto" });
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          // Appear where the pointer is, rather than drifting in from a corner.
          gsap.set(glow, { x: e.clientX, y: e.clientY });
          show(true);
        }
        x(e.clientX);
        y(e.clientY);
      };
      const onOver = (e: PointerEvent) => {
        if (e.pointerType === "mouse") tint(glow, e.target as Element);
      };
      const onOut = (e: PointerEvent) => {
        if (!e.relatedTarget) show(false);
      };
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerover", onOver, { passive: true });
      document.addEventListener("pointerout", onOut, { passive: true });
      return () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerover", onOver);
        document.removeEventListener("pointerout", onOut);
        gsap.set(glow, { autoAlpha: 0 });
      };
    });

    mm.add(MOTION_OK, () => {
      const pressed = new Set<HTMLElement>();
      const transitions = new Map<HTMLElement, string>();

      const springBack = () => {
        for (const button of pressed) {
          gsap.to(button, { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.35)", overwrite: "auto" });
        }
        pressed.clear();
      };
      const onDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse") return;
        const button = (e.target as Element | null)?.closest?.<HTMLElement>(BUTTONS);
        if (!button || button.matches(":disabled")) return;
        if (!transitions.has(button)) {
          transitions.set(button, button.style.transitionProperty);
          button.style.transitionProperty = NO_TRANSFORM;
        }
        gsap.to(button, { scale: 0.93, duration: 0.15, ease: "power2.out", overwrite: "auto" });
        pressed.add(button);
      };
      // A tap, not the start of a scroll (that ends in pointercancel).
      const onUp = (e: PointerEvent) => {
        springBack();
        if (e.pointerType === "mouse") return;
        tint(tap, e.target as Element);
        gsap.fromTo(
          tap,
          { x: e.clientX, y: e.clientY, scale: 0.2, autoAlpha: 1 },
          { scale: 1, autoAlpha: 0, duration: 0.9, ease: "power2.out", overwrite: true },
        );
      };
      document.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerup", onUp, { passive: true });
      document.addEventListener("pointercancel", springBack, { passive: true });
      return () => {
        document.removeEventListener("pointerdown", onDown);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("pointercancel", springBack);
        for (const [button, transition] of transitions) {
          gsap.killTweensOf(button, "scale");
          gsap.set(button, { scale: 1 });
          button.style.transitionProperty = transition;
        }
        gsap.set(tap, { autoAlpha: 0 });
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <>
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-glow pointer-events-none invisible fixed top-0 left-0 z-[58] -mt-[20rem] -ml-[20rem] size-[40rem] rounded-full opacity-0"
      />
      <div
        ref={tapRef}
        aria-hidden="true"
        className="pointer-glow pointer-glow-tap pointer-events-none invisible fixed top-0 left-0 z-[58] -mt-[6rem] -ml-[6rem] size-[12rem] rounded-full opacity-0"
      />
    </>
  );
}
