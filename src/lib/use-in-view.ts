"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Whether an element is on screen: at least `threshold` of it showing,
 * within `rootMargin` of the viewport. Used to start a motion as its
 * section arrives and to pause looping animations while it's away.
 */
export function useInView(ref: RefObject<Element | null>, threshold = 0, rootMargin = "0px") {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold,
      rootMargin,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, threshold, rootMargin]);

  return inView;
}
