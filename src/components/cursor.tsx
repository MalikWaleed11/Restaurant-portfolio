"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const INTERACTIVE = "a[href], button, summary, label, select, [role='button'], [role='tab'], input[type='checkbox'], input[type='radio'], input[type='range']";
const TYPING = "input, textarea, [contenteditable='true']";

/**
 * A soft ring that trails the mouse (the normal pointer stays, so nothing is
 * harder to use). It grows over links, steps aside over buttons (they have
 * their own hover: they lean toward the pointer and fill with colour) and text
 * fields, and over elements marked `data-cursor="View"` turns into a bubble
 * with that word in it. It takes its colours from the page under it, so it
 * matches each project's theme.
 *
 * It also keeps `--mx` and `--my` up to date on `data-spotlight` cards, which
 * light up where the pointer is (see globals.css).
 *
 * Mouse and trackpad only, and not for visitors who prefer reduced motion.
 */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(`${FINE_POINTER} and ${MOTION_OK}`, () => {
      const el = root.current!;
      const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
      const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
      let shown = false;
      let mode = "";
      let label = "";

      const show = (visible: boolean) => {
        if (visible === shown) return;
        shown = visible;
        gsap.to(el, { autoAlpha: visible ? 1 : 0, duration: 0.3, overwrite: "auto" });
      };

      // How the ring and bubble look in each mode.
      const look = (pressed = false) => {
        const hover = mode === "hover";
        const away = mode === "label" || mode === "typing" || mode === "button";
        gsap.to(ring.current, {
          scale: away ? 0.3 : hover ? (pressed ? 1.4 : 1.8) : pressed ? 0.75 : 1,
          opacity: away ? 0 : hover ? 1 : 0.6,
          duration: pressed ? 0.2 : 0.4,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(fill.current, { opacity: hover ? 0.14 : 0, duration: 0.4, overwrite: "auto" });
        gsap.to(bubble.current, {
          scale: mode === "label" ? 1 : 0,
          duration: mode === "label" ? 0.5 : 0.3,
          ease: mode === "label" ? "back.out(1.7)" : "power3.out",
          overwrite: "auto",
        });
      };

      const setMode = (next: string, over: Element, text = "") => {
        if (next === mode && text === label) return;
        mode = next;
        label = text;
        // The colours of whichever theme the pointer is over.
        const styles = getComputedStyle(over);
        const token = (name: string, fallback: string) => styles.getPropertyValue(name).trim() || fallback;
        el.style.setProperty("--cursor-fg", token("--color-cream", "#f4ecdd"));
        el.style.setProperty("--cursor-accent", token("--color-ember", "#e8873a"));
        el.style.setProperty("--cursor-ink", token("--color-ink", "#0f0d0b"));
        if (text) word.current!.textContent = text;
        look();
      };

      const onOver = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const target = e.target as Element;
        const labelled = target.closest<HTMLElement>("[data-cursor]");
        const interactive = target.closest(INTERACTIVE);
        // A button inside a labelled card gets the normal hover, not the label.
        const inside = interactive && interactive !== labelled && labelled?.contains(interactive);
        if (labelled && !inside) setMode("label", labelled, labelled.dataset.cursor);
        else if (target.closest(TYPING) && !interactive?.matches("input[type='checkbox'], input[type='radio'], input[type='range']"))
          setMode("typing", target);
        else if (target.closest(".btn, [data-magnetic]")) setMode("button", target);
        else if (interactive) setMode("hover", interactive);
        else setMode("default", target);
      };

      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        if (!shown) {
          // Appear where the pointer is, rather than sliding in from a corner.
          gsap.set(el, { x: e.clientX, y: e.clientY });
          show(true);
        }
        x(e.clientX);
        y(e.clientY);

        const card = (e.target as Element).closest<HTMLElement>("[data-spotlight]");
        if (card) {
          const box = card.getBoundingClientRect();
          card.style.setProperty("--mx", `${e.clientX - box.left}px`);
          card.style.setProperty("--my", `${e.clientY - box.top}px`);
        }
      };

      const onOut = (e: PointerEvent) => {
        if (!e.relatedTarget) show(false);
      };
      const onDown = () => look(true);
      const onUp = () => look();

      document.addEventListener("pointerover", onOver, { passive: true });
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onOut, { passive: true });
      document.addEventListener("pointerdown", onDown, { passive: true });
      document.addEventListener("pointerup", onUp, { passive: true });
      return () => {
        document.removeEventListener("pointerover", onOver);
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerout", onOut);
        document.removeEventListener("pointerdown", onDown);
        document.removeEventListener("pointerup", onUp);
        gsap.set(el, { autoAlpha: 0 });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="pointer-events-none invisible fixed top-0 left-0 z-[95] opacity-0"
    >
      <div
        ref={ring}
        className="absolute -top-5 -left-5 size-10 overflow-hidden rounded-full border-[1.5px] border-(color:--cursor-fg) opacity-60"
      >
        <div ref={fill} className="size-full bg-(color:--cursor-fg) opacity-0" />
      </div>
      <div
        ref={bubble}
        style={{ transform: "scale(0)" }}
        className="absolute -top-12 -left-12 grid size-24 place-items-center rounded-full bg-(color:--cursor-accent) text-[0.7rem] font-semibold tracking-[0.18em] text-(color:--cursor-ink) uppercase shadow-xl shadow-black/30"
      >
        <span ref={word} />
      </div>
    </div>
  );
}
