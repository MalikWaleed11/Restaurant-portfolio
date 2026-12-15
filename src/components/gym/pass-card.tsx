"use client";

import { useEffect, useRef } from "react";
import { BoltIcon } from "@/components/icons";
import { gym } from "@/data/gym";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { onceNear } from "@/lib/once-near";
import { useInView } from "@/lib/use-in-view";

/**
 * The free week, as a member pass you can almost hold. It flies in out of
 * the page in 3D as the section scrolls up, then floats over slowly turning
 * charge rings, a band of light sweeping across it now and then. With a
 * mouse it tilts toward the pointer.
 *
 * Three nested layers each own one motion (scroll fly-in, pointer tilt,
 * idle float), so they never fight over the same transform. The float,
 * sheen and rings are CSS and stop while the card is off screen. The motion
 * is set up as the card comes within a screen of view. With reduced motion
 * it rests at a slight angle and nothing moves.
 */
export function PassCard() {
  const ref = useRef<HTMLDivElement>(null);
  const onScreen = useInView(ref);

  useEffect(() => {
    const area = ref.current;
    const fly = area?.querySelector<HTMLElement>("[data-pass-fly]");
    const tilt = area?.querySelector<HTMLElement>("[data-pass-tilt]");
    if (!area || !fly || !tilt) return;

    return onceNear(area, () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          fly,
          { rotateX: 62, rotateY: -38, rotateZ: 24, y: 170, z: -260, opacity: 0 },
          {
            rotateX: 10,
            rotateY: -16,
            rotateZ: -7,
            y: 0,
            z: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: { trigger: area, start: "top 98%", end: "top 45%", scrub: 0.6 },
          },
        );
        ScrollTrigger.sort();
      });
      mm.add(`${MOTION_OK} and (hover: hover) and (pointer: fine)`, () => {
        const toX = gsap.quickTo(tilt, "rotateX", { duration: 0.6, ease: "power3.out" });
        const toY = gsap.quickTo(tilt, "rotateY", { duration: 0.6, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = area.getBoundingClientRect();
          toY(((e.clientX - r.left) / r.width - 0.5) * 26);
          toX(((e.clientY - r.top) / r.height - 0.5) * -22);
        };
        const leave = () => {
          toX(0);
          toY(0);
        };
        area.addEventListener("pointermove", move);
        area.addEventListener("pointerleave", leave);
        return () => {
          area.removeEventListener("pointermove", move);
          area.removeEventListener("pointerleave", leave);
        };
      });
      return () => mm.revert();
    });
  }, []);

  return (
    <div ref={ref} aria-hidden="true" data-pass data-inview={onScreen || undefined} className="relative mx-auto mt-14 grid w-full max-w-sm place-items-center py-10 [perspective:1100px] lg:mx-0">
      {/* Charge rings, turning slowly behind the card. */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 aspect-square w-[135%] -translate-1/2">
        <span className="volt-ring absolute inset-0 rounded-full border border-dashed border-volt/25" />
        <span className="volt-ring volt-ring-back absolute inset-[12%] rounded-full border-2 border-volt/10 border-t-volt/60" />
        <span className="volt-ring absolute inset-[26%] rounded-full border border-volt/15 border-r-volt/50 [animation-duration:9s]" />
        <span className="absolute inset-[30%] rounded-full bg-volt/10 blur-3xl" />
      </div>

      <div data-pass-fly className="w-full [transform:rotateX(10deg)_rotateY(-16deg)_rotateZ(-7deg)] [transform-style:preserve-3d] will-change-transform">
        <div data-pass-tilt className="[transform-style:preserve-3d] will-change-transform">
          <div className="pass-float [transform-style:preserve-3d]">
            <div className="relative aspect-[1.586] overflow-hidden rounded-[1.4rem] border border-volt/30 bg-[linear-gradient(140deg,#20251a,#0b0c0a_52%,#151a0c)] p-6 text-cream shadow-[0_40px_80px_-20px_rgb(0_0_0/0.8),0_0_60px_-10px_rgb(198_244_50/0.25)]">
              {/* A bold diagonal band of volt across the card. */}
              <span className="absolute -top-1/2 right-[3%] h-[200%] w-14 rotate-[24deg] bg-volt/90" />
              <span className="absolute -top-1/2 -right-[6%] h-[200%] w-3 rotate-[24deg] bg-volt/40" />

              <div className="relative flex h-full flex-col">
                <p className="flex items-center gap-1.5 font-display text-3xl leading-none tracking-wide uppercase">
                  <BoltIcon className="text-2xl text-volt" strokeWidth={2} />
                  {gym.name}
                </p>
                <p className="mt-1 text-[0.625rem] font-semibold tracking-[0.3em] text-stone uppercase">Free week pass</p>
                {/* The chip. */}
                <span className="mt-4 grid h-8 w-11 grid-cols-3 gap-px overflow-hidden rounded-md bg-[linear-gradient(135deg,#e9f7b8,#c6f432_45%,#7d9a1c)] p-1.5 opacity-90">
                  <span className="rounded-[1px] border border-black/25" />
                  <span className="rounded-[1px] border border-black/25" />
                  <span className="rounded-[1px] border border-black/25" />
                </span>
                <p className="mt-auto max-w-[72%] font-display text-xl tracking-[0.12em] uppercase sm:text-2xl">7 days · any class</p>
                <p className="max-w-[72%] text-[0.625rem] font-semibold tracking-[0.24em] text-stone uppercase">Starts on your first visit</p>
              </div>

              {/* The light sweeping across. */}
              <span className="pass-sheen pointer-events-none absolute inset-0 bg-[linear-gradient(105deg,transparent_38%,rgb(255_255_255/0.2)_50%,transparent_62%)]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
