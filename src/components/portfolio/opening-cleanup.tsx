"use client";

import { useLayoutEffect } from "react";

/**
 * Coming back to the homepage after the opening has played (from another
 * page of the site), its usual intro plays: this clears `data-opening`
 * before the page paints. (While the opening plays, it says "play" and stays.)
 */
export function OpeningCleanup() {
  useLayoutEffect(() => {
    const html = document.documentElement;
    if (html.dataset.opening === "done") delete html.dataset.opening;
  }, []);
  return null;
}
