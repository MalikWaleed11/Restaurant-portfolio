"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(callback: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

const asked = () => window.matchMedia(QUERY).matches;
const assumeAsked = () => true;

/**
 * Whether the visitor has asked for less motion. The server can't know, so it
 * assumes they have, and nothing autoplays before the page hydrates. Until
 * `ready`, the browser keeps that answer too, so a component far down the
 * page can put off redrawing for it until it's nearly in view.
 */
export function usePrefersReducedMotion(ready = true) {
  return useSyncExternalStore(subscribe, ready ? asked : assumeAsked, assumeAsked);
}
