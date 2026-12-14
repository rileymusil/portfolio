import type { PortableTextBlock } from "@portabletext/types";
import {
  aboutCopy,
  exhibitFallback,
  exhibitPhotosFallback,
  experience,
  milestonesFallback,
  pressFallback,
  skillGroups,
} from "@/lib/about";
import { deriveStats, formatMonthYear } from "@/lib/about-timeline";
import { sizedSanityImageUrl } from "@/lib/sanity/image";
import type {
  AboutExhibit,
  AboutExperienceItem,
  AboutImage,
  AboutPage,
  AboutPressItem,
  AboutSkillGroup,
  AboutStat,
  AboutTimelineItem,
  AboutTimelineType,
} from "@/lib/sanity/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.flatMap((item) => {
        const text = asString(item);
        return text ? [text] : [];
      })
    : [];
}

function paragraph(text: string, index: number): PortableTextBlock {
  return {
    _type: "block",
    _key: `fallback${index}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `fallback${index}s`, text, marks: [] }],
  } as unknown as PortableTextBlock;
}

/* Used when Sanity has no About document yet, or when the site is built without
   Sanity credentials (a fork, or a CI job with no secrets). Without this the
   About page would build empty rather than falling back to the copy that was
   already in the repo. */
export const aboutFallback: AboutPage = {
  bannerTitle: aboutCopy.bannerTitle,
  bannerSubtitle: aboutCopy.bannerSubtitle,
  role: aboutCopy.role,
  heroImage: null,
  headshot: { url: "/AboutPageHeadshot.jpg", alt: "Riley Musil" },
  intro: aboutCopy.intro.map(paragraph),
  pullQuote: aboutCopy.pullQuote,
  stats: deriveStats(experience),
  press: pressFallback,
  exhibit: { ...exhibitFallback, photos: exhibitPhotosFallback },
  skillGroups,
  experience,
  milestones: milestonesFallback,
  fieldPhotos: aboutCopy.fieldPhotos.map((photo) => ({
    url: photo.src,
    alt: photo.alt,
  })),
  education: aboutCopy.education,
  honors: aboutCopy.honors,
  hobbies: aboutCopy.hobbies,
  closingHeadline: aboutCopy.closingHeadline,
  closingText: aboutCopy.closingText,
};

function toImage(
  value: unknown,
  fallbackAlt: string,
  role: "cover" | "lightbox" = "cover",
): AboutImage | null {
  if (!isRecord(value)) {
    return null;
  }
  const url = asString(value.url);
  if (!url) {
    return null;
  }
  const lqip = asString(value.lqip);
  return {
    url: sizedSanityImageUrl(url, role),
    alt: asString(value.alt) ?? fallbackAlt,
    ...(lqip ? { lqip } : {}),
  };
}

function toSkillGroups(value: unknown): AboutSkillGroup[] {
  return Array.isArray(value)
    ? value.flatMap((group) => {
        if (!isRecord(group)) {
          return [];
        }
        const title = asString(group.title);
        return title ? [{ title, tags: asStringList(group.tags) }] : [];
      })
    : [];
}

function toExperience(value: unknown): AboutExperienceItem[] {
  return Array.isArray(value)
    ? value.flatMap((item) => {
        if (!isRecord(item)) {
          return [];
        }
        const role = asString(item.role);
        if (!role) {
          return [];
        }
        return [
          {
            role,
            organization: asString(item.organization) ?? "",
            dates: asString(item.dates) ?? "",
            bullets: asStringList(item.bullets),
          },
        ];
      })
    : [];
}

function toStats(value: unknown): AboutStat[] {
  return Array.isArray(value)
    ? value.flatMap((item) => {
        if (!isRecord(item)) {
          return [];
        }
        const statValue = asString(item.value);
        const label = asString(item.label);
        return statValue && label ? [{ value: statValue, label }] : [];
      })
    : [];
}

function toPress(value: unknown): AboutPressItem[] {
  return Array.isArray(value)
    ? value.flatMap((item) => {
        if (!isRecord(item)) {
          return [];
        }
        const outlet = asString(item.outlet);
        const headline = asString(item.headline);
        if (!outlet || !headline) {
          return [];
        }
        return [
          {
            outlet,
            headline,
            date: asString(item.date) ?? "",
            url: asString(item.url) ?? "",
            summary: asString(item.summary) ?? "",
            featured: item.featured === true,
          },
        ];
      })
    : [];
}

const TIMELINE_TYPES: AboutTimelineType[] = [
  "work",
  "education",
  "exhibit",
  "honor",
];

function toMilestones(value: unknown): AboutTimelineItem[] {
  return Array.isArray(value)
    ? value.flatMap((item) => {
        if (!isRecord(item)) {
          return [];
        }
        const title = asString(item.title);
        if (!title) {
          return [];
        }
        const type = TIMELINE_TYPES.find(
          (candidate) => candidate === item.type,
        );
        const date = asString(item.date);
        return [
          {
            dates: date ? formatMonthYear(date) : "",
            title,
            organization: asString(item.organization) ?? "",
            type: type ?? "honor",
            bullets: asStringList(item.bullets),
          },
        ];
      })
    : [];
}

function toExhibit(value: unknown): AboutExhibit {
  const doc = isRecord(value) ? value : {};
  const photos = Array.isArray(doc.photos)
    ? doc.photos.flatMap((photo) => {
        const image = toImage(
          photo,
          "Riley Musil's photographs on display at Caney Pines Convention Center",
          "lightbox",
        );
        return image ? [image] : [];
      })
    : [];
  return {
    photos: photos.length ? photos : exhibitPhotosFallback,
    venue: asString(doc.venue) ?? exhibitFallback.venue,
    location: asString(doc.location) ?? exhibitFallback.location,
    story: asString(doc.story) ?? exhibitFallback.story,
    articleUrl: asString(doc.articleUrl) ?? exhibitFallback.articleUrl,
  };
}

/* Each section falls back independently: an About document that has not had its
   photos uploaded yet still renders the rest of the page rather than a gap. */
export function mapAboutPage(doc: unknown): AboutPage {
  if (!isRecord(doc)) {
    return aboutFallback;
  }

  const intro = Array.isArray(doc.intro)
    ? (doc.intro.filter(isRecord) as unknown as PortableTextBlock[])
    : [];

  const fieldPhotos = Array.isArray(doc.fieldPhotos)
    ? doc.fieldPhotos.flatMap((photo) => {
        const image = toImage(photo, "Riley Musil in the field");
        return image ? [image] : [];
      })
    : [];

  const skills = toSkillGroups(doc.skillGroups);
  const roles = toExperience(doc.experience);
  const honors = asStringList(doc.honors);
  const stats = toStats(doc.stats);
  const press = toPress(doc.press);
  const milestones = toMilestones(doc.milestones);
  const finalRoles = roles.length ? roles : aboutFallback.experience;
  const hobbies = asStringList(doc.hobbies);
  const education = isRecord(doc.education)
    ? {
        title: asString(doc.education.title) ?? aboutFallback.education.title,
        school:
          asString(doc.education.school) ?? aboutFallback.education.school,
        dates: asString(doc.education.dates) ?? "",
      }
    : aboutFallback.education;

  return {
    bannerTitle: asString(doc.bannerTitle) ?? aboutFallback.bannerTitle,
    bannerSubtitle:
      asString(doc.bannerSubtitle) ?? aboutFallback.bannerSubtitle,
    role: asString(doc.role) ?? aboutFallback.role,
    heroImage: toImage(doc.heroImage, "Riley Musil at work", "lightbox"),
    headshot: toImage(doc.headshot, "Riley Musil") ?? aboutFallback.headshot,
    intro: intro.length ? intro : aboutFallback.intro,
    pullQuote: asString(doc.pullQuote) ?? "",
    stats: stats.length ? stats : deriveStats(finalRoles),
    press: press.length ? press : aboutFallback.press,
    exhibit: toExhibit(doc.exhibit),
    skillGroups: skills.length ? skills : aboutFallback.skillGroups,
    experience: finalRoles,
    milestones: milestones.length ? milestones : aboutFallback.milestones,
    fieldPhotos: fieldPhotos.length ? fieldPhotos : aboutFallback.fieldPhotos,
    education,
    honors: honors.length ? honors : aboutFallback.honors,
    hobbies: hobbies.length ? hobbies : aboutFallback.hobbies,
    closingHeadline:
      asString(doc.closingHeadline) ?? aboutFallback.closingHeadline,
    closingText: asString(doc.closingText) ?? aboutFallback.closingText,
  };
}
