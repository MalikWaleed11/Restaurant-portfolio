/**
 * Runs `setup` once `el` comes within a screen of view, rather than while
 * the page is still opening. Returns a function that stops waiting, and
 * undoes what `setup` did if it ran.
 */
export function onceNear(el: Element, setup: () => void | (() => void)) {
  let undo: void | (() => void);
  const watcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      watcher.disconnect();
      undo = setup();
    },
    { rootMargin: "100% 0px" },
  );
  watcher.observe(el);
  return () => {
    watcher.disconnect();
    undo?.();
  };
}
