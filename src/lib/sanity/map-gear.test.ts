import { describe, expect, it } from "vitest";
import { gearFallback, mapGearItems } from "@/lib/sanity/map-gear";

describe("mapGearItems", () => {
  it("shows Riley's starter gear list until gear is added in Sanity", () => {
    expect(mapGearItems([])).toEqual(gearFallback);
    expect(gearFallback.map((item) => item.name)).toContain("Zoom H6");
    expect(gearFallback.some((item) => item.placeholder)).toBe(false);
    expect(new Set(gearFallback.map((item) => item.id)).size).toBe(
      gearFallback.length,
    );
  });

  it("maps Sanity gear and drops items without a name", () => {
    const items = mapGearItems([
      {
        _id: "a",
        name: "Camera body",
        category: "Cameras",
        specs: "Full frame",
        story: [{ _type: "block", children: [] }],
        usedOn: [{ label: "Rodeo Day", href: "/photography/event/" }, {}],
        photo: { url: "https://cdn.sanity.io/images/p/production/a.jpg" },
      },
      { _id: "b", category: "Weird", name: "Thing" },
      { _id: "c" },
    ]);

    expect(items.map((item) => item.name)).toEqual(["Camera body", "Thing"]);
    expect(items[0]?.photo?.alt).toBe("Camera body");
    expect(items[0]?.photo?.fullUrl).toContain("w=1600");
    expect(items[0]?.usedOn).toEqual([
      { label: "Rodeo Day", href: "/photography/event/" },
    ]);
    expect(items[1]?.category).toBe("Other");
    expect(items[1]?.photo).toBeNull();
    expect(items[0]?.placeholder).toBe(false);
  });
});
