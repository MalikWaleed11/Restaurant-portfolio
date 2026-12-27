"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { onceNear } from "@/lib/once-near";

/**
 * A scroll scene between sections: a front door on a dark porch. While the
 * scene holds still (it's sticky) a code goes into the lock, its light
 * turns green, the handle goes down and the door swings open into a warm room, light spills out across the step, and
 * then the room grows through the doorway to fill the screen as the two
 * words rise over it.
 *
 * The room is one full-screen photo clipped to the doorway, so the same
 * image is behind the door and fills the screen at the end. The door turns
 * in 3D on its hinge; the rest is transforms, opacity and the clip.
 *
 * It's decoration (the words are a slogan, the room is mood), so it's
 * hidden from screen readers. With reduced motion it's one screen tall and
 * stays as it starts: the closed door with the words across it. The scene
 * is set up as it comes within a screen of view, not while the page opens.
 */
export function DoorScene({ image, words: [first, second] }: { image: StaticImageData; words: [string, string] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = ref.current;
    if (!scene) return;
    const q = gsap.utils.selector(scene);
    const frame = q("[data-door-frame]")[0] as HTMLElement | undefined;
    const room = q("[data-door-room]")[0] as HTMLElement | undefined;
    if (!frame || !room) return;

    // The room is clipped to exactly where the doorway sits on this screen.
    const doorway = () => {
      const box = room.getBoundingClientRect();
      const r = frame.getBoundingClientRect();
      return `inset(${r.top - box.top}px ${box.right - r.right}px ${box.bottom - r.bottom}px ${r.left - box.left}px round 2px)`;
    };

    return onceNear(scene, () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: scene, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
        });
        tl.fromTo(room, { clipPath: doorway }, { clipPath: doorway, duration: 0 }, 0)
          // A code goes in, the light turns green, the handle goes down.
          .to(
            q("[data-door-pad]"),
            {
              keyframes: [
                { backgroundColor: "#ffdca6", duration: 0.012 },
                { backgroundColor: "rgb(255 255 255 / 0.25)", duration: 0.012 },
              ],
              stagger: 0.025,
            },
            0.03,
          )
          .fromTo(q("[data-door-led]"), { opacity: 0 }, { opacity: 1, duration: 0.02 }, 0.15)
          .fromTo(
            q("[data-door-click]"),
            { scale: 0.4, opacity: 0 },
            {
              keyframes: [
                { opacity: 0.9, scale: 1, duration: 0.03 },
                { opacity: 0, scale: 2.6, duration: 0.07 },
              ],
            },
            0.15,
          )
          .to(q("[data-door-lever]"), { rotate: -32, duration: 0.06, ease: "power1.inOut" }, 0.19)
          // The door swings open, and light pours out.
          .fromTo(q("[data-door-panel]"), { rotateY: 0 }, { rotateY: 82, duration: 0.3, ease: "power2.inOut" }, 0.25)
          .fromTo(q("[data-door-dim]"), { opacity: 0.55 }, { opacity: 0, duration: 0.3 }, 0.26)
          .fromTo(q("[data-door-spill]"), { opacity: 0, scaleY: 0.3 }, { opacity: 1, scaleY: 1, duration: 0.28, ease: "power2.out" }, 0.28)
          // Then the room grows to fill the screen. (It says where it starts:
          // read back from the browser, a centred doorway comes as two sides
          // instead of four, and the edges jump as they're matched up wrong.)
          .to(q("[data-door-porch], [data-door-panel]"), { opacity: 0, duration: 0.12 }, 0.56)
          .fromTo(
            room,
            { clipPath: doorway },
            { clipPath: "inset(0px 0px 0px 0px round 0px)", duration: 0.3, ease: "power2.inOut", immediateRender: false },
            0.56,
          )
          .fromTo(room.querySelector("img"), { scale: 1.35 }, { scale: 1, duration: 0.3, ease: "power2.inOut" }, 0.56)
          .to({}, { duration: 0.08 }, 0.92);

        // The words rise one after the other. (Separate tweens, so both start hidden.)
        q("[data-door-word]").forEach((word, i) => {
          tl.fromTo(word, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: 0.14, ease: "power2.out" }, 0.7 + i * 0.05);
        });
        ScrollTrigger.sort();
      });
      return () => mm.revert();
    });
  }, []);

  return (
    <div ref={ref} data-door aria-hidden="true" className="relative h-svh motion-safe:h-[260svh]">
      <div className="sticky top-0 h-svh overflow-clip bg-[#151b18] [--door-h:calc(var(--door-w)*2.05)] [--door-w:min(46vw,30svh,17rem)]">
        {/* The porch wall: dark boards. */}
        <div data-door-porch className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgb(255_255_255/0.035)_0_2px,transparent_2px_3.25rem)]">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_45%_at_50%_45%,rgb(224_169_109/0.14),transparent_70%)]" />
          {/* A wall light beside the door. */}
          <span className="absolute top-[calc(50%-var(--door-h)*0.28)] left-[calc(50%+var(--door-w)*0.5+2.25rem)] h-9 w-5 rounded-b-full rounded-t-md bg-[#e0a96d] shadow-[0_0_40px_14px_rgb(224_169_109/0.35)]" />
          {/* The step. */}
          <span className="absolute top-[calc(50%+var(--door-h)*0.5)] left-1/2 h-4 w-[calc(var(--door-w)+5rem)] -translate-x-1/2 rounded-sm bg-[#3a423d] shadow-[0_12px_30px_rgb(0_0_0/0.5)]" />
        </div>

        {/* The room behind the door. */}
        <div data-door-room className="absolute inset-0 overflow-hidden [clip-path:inset(calc(50%-var(--door-h)/2)_calc(50%-var(--door-w)/2))]">
          <Image src={image} alt="" fill placeholder="blur" sizes="100vw" className="object-cover will-change-transform" />
          <div data-door-dim className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/0.45),transparent_45%)]" />
        </div>

        {/* Light from the open door, across the step and the boards. */}
        <span
          data-door-spill
          className="pointer-events-none absolute top-[calc(50%+var(--door-h)*0.5)] left-1/2 h-[30svh] w-[calc(var(--door-w)*2.6)] origin-top -translate-x-1/2 bg-[radial-gradient(ellipse_50%_100%_at_50%_0%,rgb(255_221_170/0.45),transparent_70%)] opacity-0 [clip-path:polygon(31%_0,69%_0,100%_100%,0_100%)]"
        />

        {/* The doorway: trim, and the door hung on its left side. */}
        <div data-door-frame className="absolute top-1/2 left-1/2 h-(--door-h) w-(--door-w) -translate-1/2">
          <div data-door-porch className="absolute -inset-3 -z-10 rounded-t-sm border-[0.75rem] border-b-0 border-[#ece6db] shadow-[0_0_0_1px_rgb(0_0_0/0.4),0_20px_60px_rgb(0_0_0/0.6)]" />
          {/* The door swings in, so it stays inside the doorway. */}
          <div className="absolute inset-0 overflow-hidden [perspective:1400px]">
            <div data-door-panel className="absolute inset-0 origin-left will-change-transform [transform-style:preserve-3d]">
              {/* The front of the door. */}
              <div className="absolute inset-0 rounded-[2px] bg-[linear-gradient(90deg,#1d4436,#25574a_55%,#1a3d31)] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)] [backface-visibility:hidden]">
                <div className="absolute inset-x-[13%] top-[6%] h-[9%] rounded-[2px] bg-[linear-gradient(#ffdca6,#e0a96d)] opacity-90 shadow-[inset_0_0_0_3px_#1a3d31,0_0_24px_rgb(255_210_150/0.35)]" />
                <div className="absolute inset-x-[13%] top-[19%] grid h-[75%] grid-cols-2 grid-rows-[2fr_3fr] gap-[9%]">
                  {[0, 1, 2, 3].map((n) => (
                    <span key={n} className="rounded-[2px] shadow-[inset_2px_2px_0_rgb(0_0_0/0.35),inset_-2px_-2px_0_rgb(255_255_255/0.07)]" />
                  ))}
                </div>
                <span className="absolute top-[11%] left-1/2 -translate-x-1/2 font-display text-[0.7rem] tracking-[0.2em] text-[#5b3d1c]">12</span>
                {/* A lever handle, and a keypad lock under it. */}
                <span
                  data-door-lever
                  className="absolute top-[50%] right-[9%] h-[2.6%] w-[30%] origin-[calc(100%-0.35rem)_50%] rounded-full bg-[linear-gradient(#fbe2b0,#c9923f_60%,#7a5220)] shadow-[0_3px_5px_rgb(0_0_0/0.45)]"
                />
                <span className="absolute top-[calc(50%+1.3%)] right-[9%] size-[9%] translate-x-[18%] -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fbe2b0,#c9923f_55%,#7a5220)] shadow-[0_2px_4px_rgb(0_0_0/0.5)]" />
                <span className="absolute top-[57%] right-[8%] flex h-[13%] w-[15%] flex-col items-center justify-between rounded-md bg-[linear-gradient(#2a2f2c,#121614)] py-[6%] shadow-[0_3px_6px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.08)]">
                  <span className="relative size-1.5 rounded-full bg-[#ff5a4e] shadow-[0_0_6px_#ff5a4e]">
                    <span data-door-led className="absolute inset-0 rounded-full bg-[#5be38c] opacity-0 shadow-[0_0_8px_#5be38c]" />
                  </span>
                  <span className="grid grid-cols-2 gap-[3px]">
                    {[0, 1, 2, 3].map((n) => (
                      <span key={n} data-door-pad className="size-1 rounded-full bg-white/25" />
                    ))}
                  </span>
                </span>
              </div>
              {/* The back of the door, seen once it has swung past halfway. */}
              <div className="absolute inset-0 rounded-[2px] bg-[linear-gradient(90deg,#163329,#1e463a)] [backface-visibility:hidden] [transform:rotateY(180deg)]" />
            </div>
          </div>

          {/* A ring of light as the lock opens. */}
          <span data-door-click className="absolute top-[calc(57%+0.6rem)] right-[15.5%] size-10 translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#5be38c] opacity-0" />
        </div>

        <p className="absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-wrap justify-center gap-x-[0.22em] px-6 text-center font-display text-[clamp(3.5rem,11vw,10rem)] leading-[0.9] text-white [text-shadow:0_6px_40px_rgb(0_0_0/0.45)]">
          <span data-door-word>{first}</span>
          <span data-door-word>{second}</span>
        </p>
      </div>
    </div>
  );
}
