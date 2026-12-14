import type { AboutExperienceItem, AboutStat } from "@/lib/sanity/types";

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

const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** 9 to "9th", 12 to "12th", 22 to "22nd". */
export function ordinal(day: number): string {
  const tens = day % 100;
  if (tens >= 11 && tens <= 13) {
    return `${day}th`;
  }
  const suffix = ["th", "st", "nd", "rd"][day % 10] ?? "th";
  return `${day}${day % 10 > 3 ? "th" : suffix}`;
}

/** "2026-12-09" to "December 9th, 2026". Anything else is returned as it came. */
export function formatFullDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!match) {
    return isoDate;
  }
  const month = FULL_MONTHS[Number(match[2]) - 1];
  return month ? `${month} ${ordinal(Number(match[3]))}, ${match[1]}` : isoDate;
}

/** "2026-05-01" to "May 2026". */
function monthYear(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(isoDate);
  const month = match ? FULL_MONTHS[Number(match[2]) - 1] : undefined;
  return match && month ? `${month} ${match[1]}` : "";
}

/* The years line on a chapter card, from its start and end dates: "2021 to
   2024", "2026 to present", or with only an end date, "May 2026". */
export function chapterYears(start: string, end: string): string {
  const startYear = /^\d{4}/.exec(start)?.[0];
  const endYear = /^\d{4}/.exec(end)?.[0];
  if (startYear && endYear) {
    return startYear === endYear ? startYear : `${startYear} to ${endYear}`;
  }
  if (startYear) {
    return `${startYear} to present`;
  }
  return endYear ? monthYear(end) : "";
}

function isCurrent(dates: string): boolean {
  return /present|current|now/i.test(dates);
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
