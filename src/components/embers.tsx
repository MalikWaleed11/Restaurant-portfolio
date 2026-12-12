"use client";

import { useEffect, useRef } from "react";
import { MOTION_OK } from "@/lib/gsap";

type Spark = {
  x: number;
  y: number;
  /** Rise speed and sideways drift, in pixels a second. */
  vy: number;
  vx: number;
  /** Diameter of the glow, in pixels, and how bright it burns (0 to 1). */
  size: number;
  glow: number;
  life: number;
  age: number;
  /** How far and how fast it sways from side to side. */
  sway: number;
  phase: number;
};

/**
 * Sparks drifting up from the hearth, drawn on a canvas over the hero photo.
 *
 * They start once the page has settled, so they never hold up the first
 * paint, and fade in. They stop while the hero is off screen or the tab is
 * hidden, and don't run at all for visitors who prefer reduced motion. Each
 * spark is the same small glow, drawn once and stamped, so a frame costs
 * very little.
 */
export function Embers({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = window.matchMedia(MOTION_OK);

    const glow = document.createElement("canvas");
    glow.width = glow.height = 64;
    const g = glow.getContext("2d");
    if (!g) return;
    const gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, "rgb(255 246 224)");
    gradient.addColorStop(0.12, "rgb(255 196 116)");
    gradient.addColorStop(0.3, "rgb(240 142 62 / 0.55)");
    gradient.addColorStop(0.6, "rgb(232 135 58 / 0.12)");
    gradient.addColorStop(1, "rgb(232 135 58 / 0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);

    let width = 0;
    let height = 0;
    let sparks: Spark[] = [];

    const spawn = (anywhere: boolean): Spark => {
      const life = 5 + Math.random() * 6;
      // About one in eight is a big, soft, slow glow, like a spark out of focus.
      const haze = Math.random() < 0.12;
      return {
        x: Math.random() * width,
        y: anywhere ? height * (0.3 + Math.random() * 0.7) : height + 30,
        vy: haze ? -(10 + Math.random() * 16) : -(20 + Math.random() * 50),
        vx: (Math.random() - 0.35) * 14,
        size: haze ? 44 + Math.random() * 40 : 10 + Math.random() * 22,
        glow: haze ? 0.4 : 1,
        life,
        age: anywhere ? Math.random() * life * 0.6 : 0,
        sway: 4 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fewer on a phone, more on a wide screen.
      const count = Math.round(Math.min(56, Math.max(16, width / 26)));
      sparks = Array.from({ length: count }, (_, i) => sparks[i] ?? spawn(true));
    };

    let frame = 0;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < sparks.length; i++) {
        let s = sparks[i];
        s.age += dt;
        if (s.age >= s.life || s.y < -s.size) s = sparks[i] = spawn(false);
        s.y += s.vy * dt;
        s.x += s.vx * dt;
        const t = s.age / s.life;
        // Fades in, burns, fades out, with a flicker on top.
        const alpha = s.glow * Math.sin(t * Math.PI) * (0.65 + 0.35 * Math.sin(s.age * 9 + s.phase));
        if (alpha <= 0) continue;
        const x = s.x + Math.sin(s.age * 1.3 + s.phase) * s.sway;
        const size = s.size * (1 - t * 0.45);
        ctx.globalAlpha = alpha;
        ctx.drawImage(glow, x - size / 2, s.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    let started = false;
    let onScreen = true;
    const update = () => {
      const run = started && onScreen && motion.matches && !document.hidden;
      if (run && !frame) {
        last = 0;
        frame = requestAnimationFrame(draw);
        canvas.dataset.on = "";
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (!motion.matches) {
        delete canvas.dataset.on;
        ctx.clearRect(0, 0, width, height);
      }
    };

    const sizer = new ResizeObserver(resize);
    sizer.observe(canvas);
    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    watcher.observe(canvas);
    document.addEventListener("visibilitychange", update);
    motion.addEventListener("change", update);

    // Wait for the page to load and the browser to have a quiet moment.
    let cancelStart = () => {};
    const begin = () => {
      const go = () => {
        started = true;
        update();
      };
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(go, { timeout: 2500 });
        cancelStart = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(go, 1200);
        cancelStart = () => clearTimeout(id);
      }
    };
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    return () => {
      cancelAnimationFrame(frame);
      cancelStart();
      window.removeEventListener("load", begin);
      sizer.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", update);
      motion.removeEventListener("change", update);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none opacity-0 transition-opacity duration-[2.5s] data-on:opacity-100 ${className}`}
    />
  );
}
