import { describe, expect, it } from "vitest";
import {
  buildTimeline,
  deriveStats,
  formatFullDate,
  formatMonthYear,
  parseStart,
} from "@/lib/about-timeline";

describe("parseStart", () => {
  it("reads the first month and year from free text", () => {
    expect(parseStart("Sept 2023 - Present")).toBe(2023 * 12 + 8);
    expect(parseStart("July 2026 - Present")).toBe(2026 * 12 + 6);
    expect(parseStart("Mar 2021 - Jul 2024")).toBe(2021 * 12 + 2);
  });

  it("treats a bare year as January and no year as unknown", () => {
    expect(parseStart("2024")).toBe(2024 * 12);
    expect(parseStart("Ongoing")).toBeNull();
    expect(parseStart("")).toBeNull();
  });
});

describe("date formatting", () => {
  it("formats ISO dates for the timeline and press list", () => {
    expect(formatMonthYear("2026-12-09")).toBe("Dec 2026");
    expect(formatFullDate("2026-12-09")).toBe("Dec 9, 2026");
    expect(formatFullDate("soon")).toBe("soon");
  });
});

describe("buildTimeline", () => {
  it("merges work, milestones and education newest first, undated last", () => {
    const timeline = buildTimeline({
      experience: [
        {
          role: "Intern",
          organization: "Church",
          dates: "Mar 2021 - Jul 2024",
          bullets: [],
        },
        {
          role: "Coordinator",
          organization: "Clinic",
          dates: "May 2026 - Present",
          bullets: [],
        },
      ],
      milestones: [
        {
          title: "Exhibit",
          organization: "Caney Pines",
          dates: "Dec 2026",
          type: "exhibit",
          bullets: [],
        },
      ],
      education: { title: "Associate's", school: "LSC", dates: "" },
    });

    expect(timeline.map((item) => item.title)).toEqual([
      "Exhibit",
      "Coordinator",
      "Intern",
      "Associate's",
    ]);
    expect(timeline[3]?.type).toBe("education");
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
      },
      {
        role: "B",
        organization: "Two",
        dates: "Mar 2021 - Jul 2024",
        bullets: [],
      },
      { role: "C", organization: "One", dates: "2025 - Present", bullets: [] },
    ]);

    expect(stats).toEqual([
      { value: "2021", label: "Behind the camera since" },
      { value: "2", label: "Organizations I've created for" },
      { value: "2", label: "Current creative roles" },
      { value: "3", label: "Photos on permanent display" },
    ]);
  });
});
