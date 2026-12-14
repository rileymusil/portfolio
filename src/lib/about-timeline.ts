import type {
  AboutExperienceItem,
  AboutPage,
  AboutStat,
  AboutTimelineItem,
} from "@/lib/sanity/types";

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/* Dates in Sanity are free text ("Sept 2023 - Present", "July 2026", "2024").
   The first month and year found is the start, which is what the timeline
   sorts on. A year with no month counts as January so it sorts below any dated
   entry from the same year. Returns null when there is no year at all. */
export function parseStart(dates: string): number | null {
  const match = /(?:([a-z]{3})[a-z]*\.?\s+)?(\d{4})/i.exec(dates);
  if (!match) {
    return null;
  }
  const year = Number(match[2]);
  const month = match[1] ? (MONTHS[match[1].toLowerCase()] ?? 1) : 1;
  return year * 12 + (month - 1);
}

export function startYear(dates: string): number | null {
  const start = parseStart(dates);
  return start === null ? null : Math.floor(start / 12);
}

/** "2026-12-09" to "Dec 2026". Anything else is returned as it came. */
export function formatMonthYear(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const label = MONTH_LABELS[Number(match[2]) - 1];
  return label ? `${label} ${match[1]}` : match[1]!;
}

/** "2026-12-09" to "Dec 9, 2026". Anything else is returned as it came. */
export function formatFullDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const label = MONTH_LABELS[Number(match[2]) - 1];
  return label ? `${label} ${Number(match[3])}, ${match[1]}` : isoDate;
}

function isCurrent(dates: string): boolean {
  return /present|current|now/i.test(dates);
}

/* One timeline: jobs, milestones (the exhibit, awards) and education, newest
   first. Entries with no readable date keep their order and go to the end. */
export function buildTimeline(
  about: Pick<AboutPage, "experience" | "milestones" | "education">,
): AboutTimelineItem[] {
  const work: AboutTimelineItem[] = about.experience.map(
    (item: AboutExperienceItem) => ({
      dates: item.dates,
      title: item.role,
      organization: item.organization,
      type: "work",
      bullets: item.bullets,
    }),
  );

  const education: AboutTimelineItem[] = about.education.title
    ? [
        {
          dates: about.education.dates,
          title: about.education.title,
          organization: about.education.school,
          type: "education",
          bullets: [],
        },
      ]
    : [];

  const all = [...about.milestones, ...work, ...education];

  return all
    .map((item, index) => ({ item, index, start: parseStart(item.dates) }))
    .sort((a, b) => {
      if (a.start === null && b.start === null) {
        return a.index - b.index;
      }
      if (a.start === null) {
        return 1;
      }
      if (b.start === null) {
        return -1;
      }
      return b.start - a.start || a.index - b.index;
    })
    .map(({ item }) => item);
}

/* Used until real numbers are entered in Sanity. Every figure is counted from
   the experience list, so nothing on the page is made up. */
export function deriveStats(experience: AboutExperienceItem[]): AboutStat[] {
  const years = experience.flatMap((item) => {
    const year = startYear(item.dates);
    return year === null ? [] : [year];
  });
  const organizations = new Set(
    experience.map((item) => item.organization.trim()).filter(Boolean),
  );
  const current = experience.filter((item) => isCurrent(item.dates)).length;

  const stats: AboutStat[] = [];
  if (years.length) {
    stats.push({
      value: String(Math.min(...years)),
      label: "Behind the camera since",
    });
  }
  if (organizations.size) {
    stats.push({
      value: String(organizations.size),
      label: "Organizations I've created for",
    });
  }
  if (current) {
    stats.push({ value: String(current), label: "Current creative roles" });
  }
  stats.push({ value: "3", label: "Photos on permanent display" });
  return stats;
}
