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
    expect(about.chapters).toEqual(aboutFallback.chapters);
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
      {
        role: "Editor",
        organization: "Acme",
        dates: "2024",
        bullets: ["Cut"],
        links: [],
      },
    ]);
  });

  it("links a role to related work by organization unless Sanity sets links", () => {
    const about = mapAboutPage({
      experience: [
        { role: "Coordinator", organization: "Wellspring Birth Center" },
        {
          role: "Strategist",
          organization: "The Kosmin Media Group",
          links: [{ label: "Reports", href: "/video/commercial/" }],
        },
      ],
    });

    expect(about.experience[0]?.links.map((l) => l.href)).toEqual([
      "/video/commercial/",
      "/photography/portraits/",
    ]);
    expect(about.experience[1]?.links).toEqual([
      { label: "Reports", href: "/video/commercial/" },
    ]);
  });
});

describe("mapAboutPage new sections", () => {
  it("falls back to the Community Impact feature and the bundled exhibit photos", () => {
    const about = mapAboutPage({ bannerTitle: "About Me" });

    expect(about.press[0]?.outlet).toBe("Community Impact");
    expect(about.press[0]?.date).toBe("2026-12-09");
    expect(about.exhibit.photos[0]?.url).toBe(
      "/exhibit/caney-pines-lake-triptych.jpg",
    );
    expect(about.exhibit.venue).toBe("Caney Pines Convention Center");
    expect(about.chapters.map((c) => c.title)).toEqual([
      "Media internship",
      "Associate's degree",
      "Photographer and media",
      "Freelance",
    ]);
    expect(about.chapters[0]?.image?.url).toBe("/AboutPage1.jpg");
    expect(about.rightNow.image?.url).toBe(
      "/exhibit/caney-pines-lake-triptych.jpg",
    );
    expect(about.education.dates).toBe("May 2026");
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

  it("uses entered stats, press, chapters and exhibit when present", () => {
    const about = mapAboutPage({
      stats: [
        { value: "120+", label: "Events covered" },
        { label: "no value" },
      ],
      press: [
        {
          outlet: "Paper",
          headline: "Older story",
          date: "2026-06-01",
        },
        {
          outlet: "Lone Star College",
          headline: "Newer story",
          date: "2027-02-10",
        },
        { outlet: "No headline" },
      ],
      chapters: [
        {
          title: "Start",
          organization: "Acme",
          startDate: "2020-03-01",
          endDate: "2022-07-01",
          link: { label: "See it", href: "/video/" },
        },
        { text: "no title" },
      ],
      rightNow: { text: "Editing a wedding film" },
      exhibit: {
        story: "My photos",
        photos: [
          { url: "https://cdn.sanity.io/images/p/production/b.jpg" },
          { alt: "no asset" },
        ],
      },
    });

    expect(about.stats).toEqual([{ value: "120+", label: "Events covered" }]);
    expect(about.press.map((p) => p.headline)).toEqual([
      "Newer story",
      "Older story",
    ]);
    expect(about.chapters).toEqual([
      {
        title: "Start",
        organization: "Acme",
        years: "2020 to 2022",
        text: "",
        image: null,
        link: { label: "See it", href: "/video/" },
      },
    ]);
    expect(about.rightNow.text).toBe("Editing a wedding film");
    expect(about.rightNow.roles.length).toBeGreaterThan(0);
    expect(about.rightNow.image).toBeNull();
    expect(about.exhibit.story).toBe("My photos");
    expect(about.exhibit.photos).toHaveLength(1);
    expect(about.exhibit.photos[0]?.url).toContain("w=1600");
    expect(about.exhibit.venue).toBe("Caney Pines Convention Center");
  });
});
