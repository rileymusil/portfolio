import { describe, expect, it } from "vitest";
import { aboutFallback, mapAboutPage } from "@/lib/sanity/map-about";

describe("mapAboutPage", () => {
  it("falls back to the repo copy when Sanity has no document", () => {
    expect(mapAboutPage(null)).toEqual(aboutFallback);
  });

  it("prefers Sanity values over the fallback", () => {
    const about = mapAboutPage({
      bannerTitle: "About Riley",
      bannerSubtitle: "Camera operator",
      role: "Director",
      honors: ["Dean's list"],
    });

    expect(about.bannerTitle).toBe("About Riley");
    expect(about.role).toBe("Director");
    expect(about.honors).toEqual(["Dean's list"]);
  });

  it("falls back per section, so a half-filled document still renders", () => {
    const about = mapAboutPage({ bannerTitle: "About Riley" });

    expect(about.bannerTitle).toBe("About Riley");
    expect(about.skillGroups).toEqual(aboutFallback.skillGroups);
    expect(about.headshot).toEqual(aboutFallback.headshot);
    expect(about.education).toEqual(aboutFallback.education);
  });

  it("maps images and drops entries with no asset", () => {
    const about = mapAboutPage({
      fieldPhotos: [
        {
          url: "https://cdn.sanity.io/images/p/production/a.jpg",
          alt: "On set",
        },
        { alt: "no asset yet" },
      ],
    });

    expect(about.fieldPhotos).toHaveLength(1);
    expect(about.fieldPhotos[0]?.alt).toBe("On set");
    expect(about.fieldPhotos[0]?.url).toContain("w=900");
  });

  it("keeps only experience entries that have a role", () => {
    const about = mapAboutPage({
      experience: [
        {
          role: "Editor",
          organization: "Acme",
          dates: "2024",
          bullets: ["Cut"],
        },
        { organization: "No role" },
      ],
    });

    expect(about.experience).toEqual([
      { role: "Editor", organization: "Acme", dates: "2024", bullets: ["Cut"] },
    ]);
  });
});

describe("mapAboutPage new sections", () => {
  it("falls back to the Community Impact feature and the bundled exhibit photos", () => {
    const about = mapAboutPage({ bannerTitle: "About Me" });

    expect(about.press[0]?.outlet).toBe("Community Impact");
    expect(about.press[0]?.featured).toBe(true);
    expect(about.exhibit.photos[0]?.url).toBe(
      "/exhibit/caney-pines-lake-triptych.jpg",
    );
    expect(about.exhibit.venue).toBe("Caney Pines Convention Center");
    expect(about.milestones).toEqual([]);
    expect(about.heroImage).toBeNull();
  });

  it("derives stats from the Sanity experience when none are entered", () => {
    const about = mapAboutPage({
      experience: [
        { role: "Editor", organization: "Acme", dates: "Jan 2019 - Present" },
      ],
    });

    expect(about.stats[0]).toEqual({
      value: "2019",
      label: "Behind the camera since",
    });
  });

  it("uses entered stats, press, milestones and exhibit when present", () => {
    const about = mapAboutPage({
      stats: [
        { value: "120+", label: "Events covered" },
        { label: "no value" },
      ],
      press: [
        {
          outlet: "Paper",
          headline: "Story",
          date: "2027-01-05",
          featured: true,
        },
        { outlet: "No headline" },
      ],
      milestones: [{ title: "Award", date: "2027-02-01", type: "honor" }],
      exhibit: {
        story: "My photos",
        photos: [
          { url: "https://cdn.sanity.io/images/p/production/b.jpg" },
          { alt: "no asset" },
        ],
      },
    });

    expect(about.stats).toEqual([{ value: "120+", label: "Events covered" }]);
    expect(about.press).toHaveLength(1);
    expect(about.press[0]).toMatchObject({
      outlet: "Paper",
      featured: true,
      url: "",
    });
    expect(about.milestones).toEqual([
      {
        title: "Award",
        dates: "Feb 2027",
        organization: "",
        type: "honor",
        bullets: [],
      },
    ]);
    expect(about.exhibit.story).toBe("My photos");
    expect(about.exhibit.photos).toHaveLength(1);
    expect(about.exhibit.photos[0]?.url).toContain("w=1600");
    expect(about.exhibit.venue).toBe("Caney Pines Convention Center");
  });
});
