import { exhibitPhotosFallback } from "@/lib/about";
import { mapPress, toImage } from "@/lib/sanity/map-about";
import type { AboutPressItem, HomeSlide } from "@/lib/sanity/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

/* Used until slides are added to the Homepage document in Sanity. */
export const slidesFallback: HomeSlide[] = [
  {
    tag: "New Project",
    headline: "About the ATM Midwifery Training Program",
    text: "A promo video I made for the Association of Texas Midwives.",
    buttonLabel: "Watch",
    buttonHref: "/video/commercial/",
    image: {
      url: "https://img.youtube.com/vi/MwKyvmDNaXw/maxresdefault.jpg",
      alt: "Still from the Association of Texas Midwives training program video",
    },
  },
  {
    tag: "Photography",
    headline: "Portrait sessions",
    text: "Recent portraits, including a session for Wellspring Birth Center.",
    buttonLabel: "View gallery",
    buttonHref: "/photography/portraits/",
    image: {
      url: "https://cdn.sanity.io/images/b2rn9uez/production/dd6d7247191c2cd37419d94cb3280f1541d48e45-4371x3278.jpg?w=1600&auto=format&q=82&fit=max",
      alt: "Portrait from the Wellspring Birth Center session",
    },
  },
];

/* The press entry marked Featured, or else the newest one. */
export function leadPress(press: AboutPressItem[]): AboutPressItem | undefined {
  return press.find((item) => item.featured) ?? press[0];
}

/* The In the News slide always comes from a press entry, so adding an article
   on the About page updates the homepage too. */
export function pressSlide(item: AboutPressItem): HomeSlide {
  return {
    tag: "In the News",
    headline: item.headline,
    text: item.summary || item.outlet,
    buttonLabel: "Read the article",
    buttonHref: item.url,
    image: item.image ?? exhibitPhotosFallback[0] ?? null,
  };
}

export const homeFallback: HomeSlide[] = [
  pressSlide(leadPress(mapPress(null))!),
  ...slidesFallback,
];

function toSlides(value: unknown): HomeSlide[] {
  return Array.isArray(value)
    ? value.filter(isRecord).flatMap((slide) => {
        const headline = asString(slide.headline);
        const buttonHref = asString(slide.buttonHref);
        if (!headline || !buttonHref) {
          return [];
        }
        return [
          {
            tag: asString(slide.tag) ?? "",
            headline,
            text: asString(slide.text) ?? "",
            buttonLabel: asString(slide.buttonLabel) ?? "View",
            buttonHref,
            image: toImage(slide.image, headline, "lightbox"),
          },
        ];
      })
    : [];
}

export function mapHomeSlides(doc: unknown): HomeSlide[] {
  const data = isRecord(doc) ? doc : {};
  const latest = leadPress(mapPress(data.press));
  const slides = toSlides(data.slides);
  return [
    ...(latest ? [pressSlide(latest)] : []),
    ...(slides.length ? slides : slidesFallback),
  ];
}
