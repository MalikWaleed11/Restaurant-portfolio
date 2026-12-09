import { AREA_ORDER, listings, type AreaId, type Listing } from "@/data/realty";

/*
 * Where each home sits on the agency's hand-drawn map of San Diego. The map
 * isn't to scale and pins mark the neighborhood, not the exact address: the
 * homes in an area are spread around its centre so none hide another.
 */

/** The map's drawing size (an SVG viewBox), north up, the Pacific to the west. */
export const MAP_WIDTH = 1000;
export const MAP_HEIGHT = 700;

export const AREA_CENTERS: Record<AreaId, { x: number; y: number }> = {
  encinitas: { x: 520, y: 120 },
  "la-jolla": { x: 420, y: 330 },
  "point-loma": { x: 430, y: 575 },
  "north-park": { x: 700, y: 470 },
};

/** Offsets for 1 to 4 homes in one area, in map units. */
const LAYOUTS: readonly (readonly [number, number])[][] = [
  [[0, 0]],
  [
    [-60, 0],
    [60, 0],
  ],
  [
    [-70, -30],
    [70, -30],
    [0, 40],
  ],
  [
    [-70, -40],
    [70, -40],
    [-70, 40],
    [70, 40],
  ],
];

export type Pin = { home: Listing; x: number; y: number };

/**
 * Every home's spot, worked out from the full list so a pin never moves when
 * filters hide its neighbours.
 */
export function placePins(homes: readonly Listing[] = listings): Map<string, Pin> {
  const pins = new Map<string, Pin>();
  for (const area of AREA_ORDER) {
    const inArea = homes.filter((h) => h.area === area).sort((a, b) => a.id.localeCompare(b.id));
    const layout = LAYOUTS[Math.min(inArea.length, LAYOUTS.length) - 1] ?? [];
    const center = AREA_CENTERS[area];
    inArea.forEach((home, i) => {
      // More homes than the layout has room for share a ring further out.
      const [dx, dy] =
        layout[i] ?? [Math.cos(i) * 110, Math.sin(i) * 80];
      pins.set(home.id, { home, x: center.x + dx, y: center.y + dy });
    });
  }
  return pins;
}

/** A pin's position as CSS percentages of the map's box. */
export const pinStyle = (pin: { x: number; y: number }) => ({
  left: `${(pin.x / MAP_WIDTH) * 100}%`,
  top: `${(pin.y / MAP_HEIGHT) * 100}%`,
});
