import { me, projects } from "@/data/portfolio";

/** What the page-change curtain shows: where you're going, in its colours. */
export type Curtain = {
  eyebrow: string;
  title: string;
  /** The curtain itself, matching the destination's background. */
  paper: string;
  /** The title's colour. */
  text: string;
  /** The thin band that leads the curtain in. */
  accent: string;
};

const portfolio = { paper: "#0f0d0b", text: "#f4ecdd", accent: "#e8873a" };

/** Each project's own palette (the same values as its theme in globals.css). */
const brands: Record<string, typeof portfolio> = {
  "cinder-sorrel": portfolio,
  volt: { paper: "#0a0b09", text: "#eef2e4", accent: "#c6f432" },
  "marlow-reed": { paper: "#f6f2ec", text: "#1c2320", accent: "#1f4a3c" },
};

/** The curtain for a page of this site, by its path. */
export function curtainFor(pathname: string): Curtain {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path === "/privacy") return { eyebrow: me.name, title: "Privacy policy", ...portfolio };
  for (const project of projects) {
    if (path === project.href) {
      return { eyebrow: project.kind, title: project.name, ...(brands[project.slug] ?? portfolio) };
    }
    if (path === `/case-studies/${project.slug}`) {
      return { eyebrow: "Case study", title: project.name, ...portfolio };
    }
  }
  return { eyebrow: me.role, title: me.name, ...portfolio };
}

/**
 * Where a link leads, if following it opens a different page of this site
 * (so the curtain should play); otherwise null. Links to a section of the
 * current page, other sites, files and the API are left alone.
 */
export function pageChange(href: string, current: string): string | null {
  let to: URL;
  let from: URL;
  try {
    from = new URL(current);
    to = new URL(href, from);
  } catch {
    return null;
  }
  if (to.origin !== from.origin) return null;
  if (to.pathname === from.pathname) return null;
  if (to.pathname.startsWith("/api/")) return null;
  // A file, like an image or a PDF.
  if (/\.[a-z0-9]+$/i.test(to.pathname)) return null;
  return to.pathname + to.search + to.hash;
}
