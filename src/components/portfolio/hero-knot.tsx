"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import poster from "@/assets/hero/knot.webp";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { KNOT_FRAMES, KNOT_SIZES, knotFrame, knotFramePath, loopDistance, wrap } from "@/lib/hero-knot";
import { filmLoadOrder } from "@/lib/liquid-film";

/** Frames kept ready ahead of the one showing (it mostly turns forward). */
const AHEAD = 6;
/** Downloads at once. */
const PARALLEL = 4;

/**
 * A glossy copper knot floating behind the top section's browser window. It
 * turns on its own, faster as the page scrolls, bobs gently, and leans toward
 * the mouse, or toward a finger on a touch screen.
 *
 * Its frames are pictures drawn ahead of time (scripts/hero-knot), so it's
 * smooth on any phone: they download once the page has loaded, while the
 * first one shows as a still. With reduced motion or data saver on, the still
 * is all there is. It's decoration, so screen readers skip it.
 */
export function HeroKnot() {
  const boxRef = useRef<HTMLDivElement>(null);
  const leanRef = useRef<HTMLDivElement>(null);
  const stillRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const lean = leanRef.current;
    const canvas = canvasRef.current;
    if (!box || !lean || !canvas || !window.matchMedia(MOTION_OK).matches) return;
    const ctx = canvas.getContext("2d");
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (!ctx || saveData || typeof createImageBitmap !== "function") return;

    // Big frames where the knot shows big or the screen is sharp, small ones otherwise.
    const size = box.offsetWidth * window.devicePixelRatio > KNOT_SIZES[1] * 1.2 ? KNOT_SIZES[0] : KNOT_SIZES[1];
    canvas.width = canvas.height = size;

    const files: (Blob | undefined)[] = [];
    const pictures = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    const abort = new AbortController();
    let alive = true;
    let visible = false;
    let started = false;
    let raf = 0;
    let begun = 0;
    let drawn = -1;

    const download = async () => {
      const queue = filmLoadOrder(KNOT_FRAMES);
      const worker = async () => {
        for (let i = queue.shift(); i !== undefined && alive; i = queue.shift()) {
          try {
            const response = await fetch(knotFramePath(size, i), { signal: abort.signal });
            if (response.ok) files[i] = await response.blob();
          } catch {
            if (!alive) return;
          }
        }
      };
      await Promise.all(Array.from({ length: PARALLEL }, worker));
    };

    const decode = (i: number) => {
      const file = files[i];
      if (!file || pictures.has(i) || decoding.has(i) || decoding.size >= 2) return;
      decoding.add(i);
      createImageBitmap(file)
        .then((picture) => {
          if (alive) pictures.set(i, picture);
          else picture.close();
        })
        .catch(() => {
          files[i] = undefined;
        })
        .finally(() => decoding.delete(i));
    };

    // The closest frame that's ready, preferring ones it has already passed.
    const nearest = (i: number) => {
      for (let d = 0; d <= KNOT_FRAMES / 2; d++) {
        if (pictures.has(wrap(i - d, KNOT_FRAMES))) return wrap(i - d, KNOT_FRAMES);
        if (pictures.has(wrap(i + d, KNOT_FRAMES))) return wrap(i + d, KNOT_FRAMES);
      }
      return -1;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive || !visible) return;
      if (!begun) begun = now;
      const frame = knotFrame((now - begun) / 1000, window.scrollY, window.innerHeight);
      for (let d = 0; d <= AHEAD; d++) decode(wrap(frame + d, KNOT_FRAMES));
      decode(wrap(frame - 1, KNOT_FRAMES));
      for (const [i, picture] of pictures) {
        if (loopDistance(i, frame, KNOT_FRAMES) > AHEAD + 2) {
          picture.close();
          pictures.delete(i);
        }
      }
      const show = pictures.has(frame) ? frame : nearest(frame);
      if (show >= 0 && show !== drawn) {
        drawn = show;
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(pictures.get(show)!, 0, 0, size, size);
        // The canvas has taken over from the still.
        stillRef.current?.style.setProperty("visibility", "hidden");
      }
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (started || !alive) return;
      started = true;
      void download();
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    // It only turns while it's on screen.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    watcher.observe(box);

    // It leans toward the mouse, or a finger, wherever it is on the screen.
    gsap.set(lean, { transformPerspective: 900 });
    const quick = (prop: string) => gsap.quickTo(lean, prop, { duration: 1.1, ease: "power3" });
    const turnX = quick("rotationX");
    const turnY = quick("rotationY");
    const moveX = quick("x");
    const moveY = quick("y");
    const toward = (x: number, y: number) => {
      const rect = box.getBoundingClientRect();
      const dx = gsap.utils.clamp(-1, 1, (x - (rect.left + rect.width / 2)) / (window.innerWidth / 2));
      const dy = gsap.utils.clamp(-1, 1, (y - (rect.top + rect.height / 2)) / (window.innerHeight / 2));
      turnY(dx * 18);
      turnX(dy * -14);
      moveX(dx * 16);
      moveY(dy * 12);
    };
    const settle = () => toward(box.getBoundingClientRect().left + box.offsetWidth / 2, box.getBoundingClientRect().top + box.offsetHeight / 2);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") toward(e.clientX, e.clientY);
    };
    const onTouch = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (touch) toward(touch.clientX, touch.clientY);
    };
    const onLeave = (e: PointerEvent) => {
      if (!e.relatedTarget) settle();
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("pointerout", onLeave, { passive: true });
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", settle, { passive: true });

    return () => {
      alive = false;
      abort.abort();
      cancelAnimationFrame(raf);
      watcher.disconnect();
      window.removeEventListener("load", start);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerout", onLeave);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", settle);
      gsap.killTweensOf(lean);
      for (const picture of pictures.values()) picture.close();
      pictures.clear();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 right-0 -z-10 w-[54%] translate-x-[4%] -translate-y-[50%] sm:w-[44%] sm:-translate-y-[40%] lg:w-[62%] lg:translate-x-[8%] lg:-translate-y-[56%] xl:translate-x-[26%] xl:-translate-y-[54%]"
    >
      {/* A soft glow behind it, so the copper stands off the paper. */}
      <div className="absolute -inset-[8%] bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-ember)_26%,transparent),transparent_62%)]" />
      <div className="knot-float">
        <div ref={leanRef} className="relative aspect-square will-change-transform">
          <div ref={stillRef} className="absolute inset-0">
            <Image src={poster} alt="" fill sizes="(min-width: 1024px) 32vw, 48vw" className="object-contain" />
          </div>
          <canvas ref={canvasRef} className="absolute inset-0 size-full" />
        </div>
      </div>
    </div>
  );
}
