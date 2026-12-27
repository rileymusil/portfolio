import type { PortableTextBlock } from "@portabletext/types";
import {
  aboutCopy,
  chaptersFallback,
  clientsFallback,
  exhibitFallback,
  exhibitPhotosFallback,
  experience,
  pressFallback,
  rightNowFallback,
  roleLinksFor,
} from "@/lib/about";
import { chapterYears } from "@/lib/about-timeline";
import { sizedSanityImageUrl } from "@/lib/sanity/image";
import type {
  AboutChapter,
  AboutClient,
  AboutExhibit,
  AboutExperienceItem,
  AboutImage,
  AboutLink,
  AboutPage,
  AboutPressItem,
  AboutRightNow,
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

function records(value: unknown): Array<Record<string, unknown>> {
  return Array.isArray(value) ? value.filter(isRecord) : [];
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
  clients: clientsFallback,
  press: pressFallback,
  exhibit: { ...exhibitFallback, photos: exhibitPhotosFallback },
  chapters: chaptersFallback,
  rightNow: rightNowFallback,
  experience,
  /* A collage of four items from public/gear, until a cover is set in Studio
     or the Gear Collection has a photo. */
  gearCover: {
    url: "/gear/collection-cover.jpg",
    alt: "Riley Musil's camera, lens, microphone and recorder",
  },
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

export function toImage(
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

function toLinks(value: unknown): AboutLink[] {
  return records(value).flatMap((link) => {
    const label = asString(link.label);
    const href = asString(link.href);
    return label && href ? [{ label, href }] : [];
  });
}

function toExperience(value: unknown): AboutExperienceItem[] {
  return records(value).flatMap((item) => {
    const role = asString(item.role);
    if (!role) {
      return [];
    }
    const organization = asString(item.organization) ?? "";
    const links = toLinks(item.links);
    return [
      {
        role,
        organization,
        dates: asString(item.dates) ?? "",
        bullets: asStringList(item.bullets),
        links: links.length ? links : roleLinksFor(organization),
        ...(item.hideOnResume === true ? { hideOnResume: true } : {}),
      },
    ];
  });
}

function toClients(value: unknown): AboutClient[] {
  return records(value).flatMap((item) => {
    const name = asString(item.name);
    return name ? [{ name, logo: toImage(item.logo, `${name} logo`) }] : [];
  });
}

/* Newest first, so the first entry is the latest feature everywhere it shows. */
function toPress(value: unknown): AboutPressItem[] {
  return records(value)
    .flatMap((item) => {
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
          image: toImage(item.image, headline, "lightbox"),
          featured: item.featured === true,
        },
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

function toLink(value: unknown): AboutLink | null {
  return toLinks(isRecord(value) ? [value] : [])[0] ?? null;
}

function toChapters(value: unknown): AboutChapter[] {
  return records(value).flatMap((item) => {
    const title = asString(item.title);
    if (!title) {
      return [];
    }
    return [
      {
        title,
        organization: asString(item.organization) ?? "",
        years: chapterYears(
          asString(item.startDate) ?? "",
          asString(item.endDate) ?? "",
        ),
        text: asString(item.text) ?? "",
        image: toImage(item.image, title),
        link: toLink(item.link),
      },
    ];
  });
}

/* With no Right now entry in Sanity at all, the built-in one shows, photo
   included. Once Riley fills it in, the photo is whatever he sets there. */
function toRightNow(value: unknown): AboutRightNow {
  if (!isRecord(value)) {
    return rightNowFallback;
  }
  const roles = asStringList(value.roles);
  return {
    text: asString(value.text) ?? rightNowFallback.text,
    roles: roles.length ? roles : rightNowFallback.roles,
    image: toImage(value.image, "Riley Musil"),
    links: toLinks(value.links),
  };
}

function toExhibit(value: unknown): AboutExhibit {
  const doc = isRecord(value) ? value : {};
  const photos = records(doc.photos).flatMap((photo) => {
    const image = toImage(
      photo,
      "Riley Musil's photographs on display at Caney Pines Convention Center",
      "lightbox",
    );
    return image ? [image] : [];
  });
  return {
    photos: photos.length ? photos : exhibitPhotosFallback,
    venue: asString(doc.venue) ?? exhibitFallback.venue,
    location: asString(doc.location) ?? exhibitFallback.location,
    story: asString(doc.story) ?? exhibitFallback.story,
    articleUrl: asString(doc.articleUrl) ?? exhibitFallback.articleUrl,
  };
}

export function mapPress(value: unknown): AboutPressItem[] {
  const press = toPress(value);
  return press.length ? press : pressFallback;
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

  const fieldPhotos = records(doc.fieldPhotos).flatMap((photo) => {
    const image = toImage(photo, "Riley Musil in the field");
    return image ? [image] : [];
  });

  const roles = toExperience(doc.experience);
  const finalRoles = roles.length ? roles : aboutFallback.experience;
  const honors = asStringList(doc.honors);
  const hobbies = asStringList(doc.hobbies);
  const clients = toClients(doc.clients);
  const chapters = toChapters(doc.chapters);
  const education = isRecord(doc.education)
    ? {
        title: asString(doc.education.title) ?? aboutFallback.education.title,
        school:
          asString(doc.education.school) ?? aboutFallback.education.school,
        dates: asString(doc.education.dates) ?? aboutFallback.education.dates,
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
    clients: clients.length ? clients : aboutFallback.clients,
    press: mapPress(doc.press),
    exhibit: toExhibit(doc.exhibit),
    chapters: chapters.length ? chapters : aboutFallback.chapters,
    rightNow: toRightNow(doc.rightNow),
    experience: finalRoles,
    fieldPhotos: fieldPhotos.length ? fieldPhotos : aboutFallback.fieldPhotos,
    gearCover:
      toImage(doc.gearCover, "Riley Musil's camera gear") ??
      toImage(doc.firstGearPhoto, "Riley Musil's camera gear") ??
      aboutFallback.gearCover,
    education,
    honors: honors.length ? honors : aboutFallback.honors,
    hobbies: hobbies.length ? hobbies : aboutFallback.hobbies,
    closingHeadline:
      asString(doc.closingHeadline) ?? aboutFallback.closingHeadline,
    closingText: asString(doc.closingText) ?? aboutFallback.closingText,
  };
}
