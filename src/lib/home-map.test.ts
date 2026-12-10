import { describe, expect, it } from "vitest";
import { listings } from "@/data/realty";
import { AREA_CENTERS, MAP_HEIGHT, MAP_WIDTH, placePins, pinStyle } from "@/lib/home-map";

describe("placePins", () => {
  const pins = placePins();

  it("places every home inside the map", () => {
    expect(pins.size).toBe(listings.length);
    for (const pin of pins.values()) {
      expect(pin.x).toBeGreaterThan(0);
      expect(pin.x).toBeLessThan(MAP_WIDTH);
      expect(pin.y).toBeGreaterThan(0);
      expect(pin.y).toBeLessThan(MAP_HEIGHT);
    }
  });

  it("keeps each home near its own neighborhood, without overlapping", () => {
    const all = [...pins.values()];
    for (const pin of all) {
      const center = AREA_CENTERS[pin.home.area];
      expect(Math.hypot(pin.x - center.x, pin.y - center.y)).toBeLessThan(100);
    }
    for (const a of all) {
      for (const b of all) {
        if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(70);
      }
    }
  });

  it("doesn't move a pin when other homes are filtered out", () => {
    const fewer = placePins(listings.filter((h) => h.price < 1_500_000));
    for (const [id, pin] of fewer) {
      // Positions come from the area's full list, so they match.
      if (listings.filter((h) => h.area === pin.home.area).every((h) => h.price < 1_500_000)) {
        expect(pin).toEqual(pins.get(id));
      }
    }
    expect(placePins().get("calle-serena")).toEqual(pins.get("calle-serena"));
  });

  it("turns map units into percentages", () => {
    expect(pinStyle({ x: 500, y: 350 })).toEqual({ left: "50%", top: "50%" });
  });
});
