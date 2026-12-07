import type { Dietary, MenuItem } from "@/data/menu";

/** Dietary tags that also satisfy another (anything vegan is vegetarian). */
const IMPLIES: Partial<Record<Dietary, Dietary[]>> = {
  vegan: ["vegetarian"],
};

function tagsFor(item: MenuItem): Set<Dietary> {
  const tags = new Set<Dietary>(item.dietary ?? []);
  for (const tag of item.dietary ?? []) {
    for (const implied of IMPLIES[tag] ?? []) tags.add(implied);
  }
  return tags;
}

/** Keeps the items that meet *every* selected dietary requirement. */
export function filterMenuItems<T extends MenuItem>(
  items: readonly T[],
  required: readonly Dietary[],
): T[] {
  if (required.length === 0) return [...items];
  return items.filter((item) => {
    const tags = tagsFor(item);
    return required.every((tag) => tags.has(tag));
  });
}
