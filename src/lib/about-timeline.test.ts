import { describe, expect, it } from "vitest";
import {
  chapterYears,
  deriveStats,
  formatFullDate,
  ordinal,
  parseStart,
} from "@/lib/about-timeline";

describe("parseStart", () => {
  it("reads the first month and year from free text", () => {
    expect(parseStart("Sept 2023 - Present")).toBe(2023 * 12 + 8);
    expect(parseStart("July 2026 - Present")).toBe(2026 * 12 + 6);
  });

  it("treats a bare year as January and no year as unknown", () => {
    expect(parseStart("2024")).toBe(2024 * 12);
    expect(parseStart("Ongoing")).toBeNull();
  });
});

describe("date formatting", () => {
  it("uses ordinal day suffixes", () => {
    expect(ordinal(1)).toBe("1st");
    expect(ordinal(2)).toBe("2nd");
    expect(ordinal(3)).toBe("3rd");
    expect(ordinal(9)).toBe("9th");
    expect(ordinal(11)).toBe("11th");
    expect(ordinal(12)).toBe("12th");
    expect(ordinal(22)).toBe("22nd");
    expect(ordinal(31)).toBe("31st");
  });

  it("formats ISO dates as December 9th, 2026", () => {
    expect(formatFullDate("2026-12-09")).toBe("December 9th, 2026");
    expect(formatFullDate("soon")).toBe("soon");
  });
});

describe("deriveStats", () => {
  it("counts only what the experience list shows", () => {
    const stats = deriveStats([
      {
        role: "A",
        organization: "One",
        dates: "May 2026 - Present",
        bullets: [],
        links: [],
      },
      {
        role: "B",
        organization: "Two",
        dates: "Mar 2021 - Jul 2024",
        bullets: [],
        links: [],
      },
      {
        role: "C",
        organization: "One",
        dates: "2025 - Present",
        bullets: [],
        links: [],
      },
    ]);

    expect(stats).toEqual([
      { value: "2021", label: "Behind the camera since" },
      { value: "2", label: "Organizations I've created for" },
      { value: "2", label: "Current creative roles" },
      { value: "3", label: "Photos on permanent display" },
    ]);
  });
});

describe("chapterYears", () => {
  it("formats start and end dates for a chapter card", () => {
    expect(chapterYears("2021-03-01", "2024-07-01")).toBe("2021 to 2024");
    expect(chapterYears("2026-01-01", "2026-05-01")).toBe("2026");
    expect(chapterYears("2026-06-01", "")).toBe("2026 to present");
    expect(chapterYears("", "2026-05-01")).toBe("May 2026");
    expect(chapterYears("", "")).toBe("");
  });
});
