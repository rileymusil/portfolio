import { describe, expect, it } from "vitest";
import { projectFallback } from "@/lib/project-links";
import { slugify, withSlugs } from "@/lib/project-slug";

describe("slugify", () => {
  it("makes a readable link from a title", () => {
    expect(slugify("Hannah Testimonial — Wellspring Birth Center")).toBe(
      "hannah-testimonial-wellspring-birth-center",
    );
    expect(slugify("Kingwood Report: $13 Million Dollar Center")).toBe(
      "kingwood-report-13-million-dollar-center",
    );
    expect(slugify("  Café & Co.  ")).toBe("cafe-and-co");
  });
});

describe("withSlugs", () => {
  it("keeps links unique when titles repeat", () => {
    const items = withSlugs([
      { id: "abc123xyz", title: "Headshots" },
      { id: "def456xyz", title: "Headshots" },
      { id: "ghi", title: "Rodeo Day" },
    ]);
    expect(items.map((item) => item.slug)).toEqual([
      "headshots-abc123",
      "headshots-def456",
      "rodeo-day",
    ]);
  });
});

describe("projectFallback", () => {
  it("maps a missing project page to its category", () => {
    expect(projectFallback("/video/commercial/new-promo/")).toEqual({
      categoryPath: "/video/commercial/",
      slug: "new-promo",
    });
    expect(projectFallback("/photography/event/rodeo-day")).toEqual({
      categoryPath: "/photography/event/",
      slug: "rodeo-day",
    });
    expect(projectFallback("/about/nothing/")).toBeNull();
  });
});
