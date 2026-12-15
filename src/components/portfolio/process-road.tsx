"use client";

import { useEffect, useId, useRef } from "react";
import { steps } from "@/data/portfolio";
import { gsap, MOTION_OK } from "@/lib/gsap";

type Point = { x: number; y: number };

/**
 * A smooth curve through the points (a Catmull-Rom spline, written as SVG
 * cubic Béziers), so the road bends gently through every stop.
 */
function curveThrough(points: Point[]) {
  if (points.length < 2) return "";
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
  }
  return d;
}

/**
 * The four steps, joined by a road. As the steps scroll up the screen a
 * ribbon draws itself along the road with a glowing dot riding its tip, and
 * each step lights up as the dot reaches it.
 *
 * The road is worked out from where the stops actually sit, so it fits any
 * screen: across the top of the cards on big screens, down their left side
 * on smaller ones. Only transforms change as you scroll, so it costs a
 * phone almost nothing. With reduced motion the road is simply drawn, every
 * step lit.
 */
export function ProcessRoad() {
  const boxRef = useRef<HTMLDivElement>(null);
  const gradient = useId();

  useEffect(() => {
    const box = boxRef.current;
    const canvas = box?.querySelector<HTMLElement>("[data-road-canvas]");
    const cover = canvas?.querySelector<HTMLElement>("[data-road-cover]");
    const track = box?.querySelector<SVGPathElement>("[data-road-track]");
    const ribbon = box?.querySelector<SVGPathElement>("[data-road-ribbon]");
    const fill = box?.querySelector<SVGLinearGradientElement>("linearGradient");
    const rider = box?.querySelector<HTMLElement>("[data-road-rider]");
    const items = [...(box?.querySelectorAll<HTMLElement>("[data-road-step]") ?? [])];
    if (!box || !canvas || !cover || !track || !ribbon || !fill || !rider || !items.length) return;

    let length = 0;
    let stops: number[] = [];
    let progress = 0;
    let across = true;
    let area = { x: 0, y: 0, width: 0, height: 0 };

    // The ribbon is drawn once, in full. What moves is a cover the colour of
    // the page sliding off it, just ahead of the dot: both transforms, so the
    // scroll never has to repaint anything.
    const render = () => {
      const at = progress * length;
      const point = ribbon.getPointAtLength(at);
      cover.style.transform = across ? `translateX(${point.x - area.x}px)` : `translateY(${point.y - area.y}px)`;
      rider.style.transform = `translate(${point.x}px, ${point.y}px)`;
      rider.style.opacity = progress > 0.002 && progress < 0.998 ? "1" : "0";
      items.forEach((item, i) => item.toggleAttribute("data-on", at >= stops[i] - 2));
    };

    // Measure where each stop is, run the road through them, and note how
    // far along the road each one sits.
    const build = () => {
      // Layout offsets, not screen positions, so a card mid-animation can't skew them.
      const origin = { width: box.offsetWidth, height: box.offsetHeight };
      across = window.matchMedia("(min-width: 64rem)").matches;
      const points = items.map((item) => {
        const stop = item.querySelector<HTMLElement>("[data-road-stop]")!;
        return {
          x: item.offsetLeft + stop.offsetLeft + stop.offsetWidth / 2,
          y: item.offsetTop + stop.offsetTop + stop.offsetHeight / 2,
        };
      });
      const first = points[0];
      const last = points[points.length - 1];
      const lead = across ? { x: Math.max(0, first.x - 160), y: first.y + 34 } : { x: first.x + 10, y: first.y - 90 };
      const tail = across ? { x: Math.min(origin.width, last.x + 120), y: last.y - 24 } : { x: last.x + 8, y: last.y + 70 };
      // Down the side of the cards, the road sways between stops.
      const route = across
        ? points
        : points.flatMap((p, i) => {
            const next = points[i + 1];
            return next ? [p, { x: p.x + (i % 2 === 0 ? 14 : -10), y: (p.y + next.y) / 2 }] : [p];
          });
      const d = curveThrough([lead, ...route, tail]);
      track.setAttribute("d", d);
      ribbon.setAttribute("d", d);
      // The drawing only covers the road itself (not the cards beside it).
      const pad = 10;
      const bounds = track.getBBox();
      area = { x: bounds.x - pad, y: bounds.y - pad, width: bounds.width + pad * 2, height: bounds.height + pad * 2 };
      for (const svg of canvas.querySelectorAll("svg")) svg.setAttribute("viewBox", `${area.x} ${area.y} ${area.width} ${area.height}`);
      Object.assign(canvas.style, { left: `${area.x}px`, top: `${area.y}px`, width: `${area.width}px`, height: `${area.height}px` });
      length = ribbon.getTotalLength();

      // Each stop's distance along the road: the nearest of a few hundred samples.
      const samples = Array.from({ length: 241 }, (_, i) => {
        const at = (i / 240) * length;
        return { at, point: ribbon.getPointAtLength(at) };
      });
      stops = points.map((p) => samples.reduce((best, s) => (Math.hypot(s.point.x - p.x, s.point.y - p.y) < Math.hypot(best.point.x - p.x, best.point.y - p.y) ? s : best)).at);
      render();
    };

    build();
    const resize = new ResizeObserver(build);
    resize.observe(box);

    const mm = gsap.matchMedia();
    mm.add({ motion: MOTION_OK, still: "(prefers-reduced-motion: reduce)" }, (context) => {
      if (context.conditions?.still) {
        progress = 1;
        render();
        return;
      }
      const state = { p: 0 };
      progress = 0;
      render();
      gsap.to(state, {
        p: 1,
        ease: "none",
        scrollTrigger: { trigger: box, start: "top 82%", end: "bottom 62%", scrub: 0.5 },
        onUpdate: () => {
          progress = state.p;
          render();
        },
      });
    });

    return () => {
      resize.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <div ref={boxRef} className="relative mt-14 lg:mt-10 lg:pt-28">
      {/* The road, on its own layer and only as big as the road: the ribbon,
          the cover that slides off it, and the dotted track on top. */}
      <div data-road-canvas aria-hidden="true" className="pointer-events-none absolute top-0 left-0 overflow-hidden [contain:strict]">
        <svg className="absolute inset-0 size-full">
          <defs>
            <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1000" y2="0">
              <stop offset="0" style={{ stopColor: "var(--color-ember-deep)" }} />
              <stop offset="0.55" style={{ stopColor: "var(--color-ember)" }} />
              <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--color-ember) 55%, #f6c27a)" }} />
            </linearGradient>
          </defs>
          <path data-road-ribbon fill="none" stroke={`url(#${gradient})`} strokeWidth="5" strokeLinecap="round" />
        </svg>
        <span data-road-cover className="absolute inset-0 bg-ink will-change-transform" />
        <svg className="absolute inset-0 size-full">
          <path data-road-track fill="none" stroke="var(--color-line)" strokeWidth="2" strokeLinecap="round" strokeDasharray="1 9" />
        </svg>
      </div>
      {/* The dot riding the tip of the ribbon. */}
      <span data-road-rider aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 opacity-0 will-change-transform">
        <span className="grid size-5 -translate-1/2 place-items-center rounded-full bg-ember shadow-[0_0_0_5px_color-mix(in_srgb,var(--color-ember)_25%,transparent),0_0_28px_8px_color-mix(in_srgb,var(--color-ember)_45%,transparent)]">
          <span className="size-2 rounded-full bg-[#fff6e6]" />
        </span>
      </span>

      <ol className="grid gap-5 pl-12 lg:grid-cols-4 lg:pl-0">
        {steps.map((step, i) => (
          <li
            key={step.title}
            data-road-step
            data-on
            className="group relative flex flex-col rounded-2xl border border-line bg-coal p-6 transition-colors duration-500 data-[on]:border-ember/35 sm:p-7 lg:min-h-64"
          >
            {/* The stop on the road: down the left on phones, above the card on big screens. */}
            <span
              data-road-stop
              aria-hidden="true"
              className={`absolute top-9 -left-[2.6rem] grid size-5 place-items-center rounded-full border-2 border-line bg-ink transition-colors duration-500 group-data-[on]:border-ember group-data-[on]:bg-ember lg:left-[calc(50%-0.625rem)] ${
                i % 2 === 0 ? "lg:-top-24" : "lg:-top-10"
              }`}
            >
              <span className="size-1.5 rounded-full bg-ink opacity-0 transition-opacity duration-500 group-data-[on]:opacity-100" />
            </span>
            <span className="font-display text-5xl text-stone tabular-nums transition-colors duration-500 group-data-[on]:text-ember">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-auto pt-12 font-display text-3xl">{step.title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-pretty text-stone">{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
