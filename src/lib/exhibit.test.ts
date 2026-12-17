import { describe, expect, it } from "vitest";
import { exhibitPress } from "@/lib/exhibit";
import type { AboutPressItem } from "@/lib/sanity/types";

function item(overrides: Partial<AboutPressItem>): AboutPressItem {
  return {
    outlet: "Outlet",
    headline: "Headline",
    date: "2026-12-09",
    url: "https://example.com/story",
    summary: "",
    image: null,
    featured: false,
    ...overrides,
  };
}

describe("exhibitPress", () => {
  it("keeps entries that name Caney Pines or link the exhibit article", () => {
    const named = item({ headline: "Photos debut at Caney Pines" });
    const linked = item({ url: "https://example.com/article" });
    const other = item({ headline: "Student filmmaker profile" });
    expect(
      exhibitPress([named, linked, other], "https://example.com/article"),
    ).toEqual([named, linked]);
  });
});
