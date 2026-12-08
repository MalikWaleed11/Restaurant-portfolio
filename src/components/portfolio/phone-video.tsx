"use client";

import { useEffect, useRef } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/**
 * A screen recording in a phone frame. It plays muted and on a loop while it's
 * on screen, and only downloads once it's near. Visitors who prefer reduced
 * motion get the poster and play controls instead.
 */
export function PhoneVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reducedMotion) return;
    video.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.2 },
    );
    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [reducedMotion]);

  return (
    <div className="overflow-hidden rounded-[1.75rem] border-[5px] border-ash bg-ink shadow-2xl ring-1 shadow-black/70 ring-line sm:rounded-[2.25rem] sm:border-[7px]">
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted
        loop
        playsInline
        preload="none"
        controls={reducedMotion}
        aria-label={label}
        className="block aspect-[9/16] w-full bg-ink object-cover"
      />
    </div>
  );
}
