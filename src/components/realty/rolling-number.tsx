"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

/**
 * A figure that rolls to its new value when it changes. GSAP owns the text
 * after the first render; React only supplies the starting value.
 */
export function RollingNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const [initial] = useState(() => format(value));

  useEffect(() => {
    const el = ref.current;
    if (!el || shown.current === value) return;
    const show = (n: number) => {
      shown.current = n;
      el.textContent = format(n);
    };
    if (!window.matchMedia(MOTION_OK).matches) return show(value);
    const count = { n: shown.current };
    const tween = gsap.to(count, {
      n: value,
      duration: 0.6,
      ease: "power3.out",
      onUpdate: () => show(count.n),
    });
    return () => {
      tween.kill();
    };
  }, [value, format]);

  return <span ref={ref}>{initial}</span>;
}
