import { describe, expect, it } from "vitest";
import type { MenuItem } from "@/data/menu";
import { filterMenuItems } from "@/lib/menu-filter";

const items: MenuItem[] = [
  { name: "Bread", description: "", price: 9, dietary: ["vegetarian"] },
  { name: "Greens", description: "", price: 15, dietary: ["vegan", "gluten-free"] },
  { name: "Chicken", description: "", price: 29, dietary: ["gluten-free"] },
  { name: "Burger", description: "", price: 21 },
];

const names = (list: MenuItem[]) => list.map((i) => i.name);

describe("filterMenuItems", () => {
  it("returns everything when no filter is selected", () => {
    expect(filterMenuItems(items, [])).toHaveLength(4);
  });

  it("treats vegan dishes as vegetarian too", () => {
    expect(names(filterMenuItems(items, ["vegetarian"]))).toEqual(["Bread", "Greens"]);
  });

  it("requires every selected tag", () => {
    expect(names(filterMenuItems(items, ["vegetarian", "gluten-free"]))).toEqual(["Greens"]);
  });
});
