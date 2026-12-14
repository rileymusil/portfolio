import { describe, expect, it } from "vitest";
import { homeFallback, mapHomeSlides } from "@/lib/sanity/map-home";

describe("mapHomeSlides", () => {
  it("leads with the Community Impact article, then the built-in slides", () => {
    expect(homeFallback.map((slide) => slide.tag)).toEqual([
      "In the News",
      "New Project",
      "Photography",
    ]);
    expect(homeFallback[0]?.buttonLabel).toBe("Read the article");
    expect(mapHomeSlides(null)).toEqual(homeFallback);
  });

  it("makes the newest press entry the first slide", () => {
    const slides = mapHomeSlides({
      press: [
        { outlet: "Community Impact", headline: "Old", date: "2026-12-09" },
        {
          outlet: "Lone Star College",
          headline: "New",
          date: "2027-02-10",
          url: "https://lonestar.edu/a",
        },
      ],
      slides: [
        {
          tag: "Photography",
          headline: "Gallery",
          buttonHref: "/photography/",
        },
        { headline: "No link" },
      ],
    });

    expect(slides.map((slide) => slide.headline)).toEqual(["New", "Gallery"]);
    expect(slides[0]?.buttonHref).toBe("https://lonestar.edu/a");
    expect(slides[1]?.buttonLabel).toBe("View");
  });
});
