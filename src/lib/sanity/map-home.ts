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
    focus: "50% 50%",
  },
  {
    tag: "Photography",
    headline: "Christmas portraits with Lilly",
    text: "A holiday-themed shoot with my baby sister Lilly.",
    buttonLabel: "View gallery",
    buttonHref: "/photography/portraits/lilly-christmas-session/",
    image: {
      url: "https://cdn.sanity.io/images/b2rn9uez/production/4ebf825a5934a103fe4ecb1f296557f6a8c7dbcf-2953x3938.jpg?w=1600&auto=format&q=82&fit=max",
      alt: "Christmas portrait of Lilly",
    },
    /* A tall photo in a wide frame: keep the top so her hood isn't cut off. */
    focus: "50% 15%",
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
    focus: "50% 50%",
  };
}

export const homeFallback: HomeSlide[] = [
  pressSlide(leadPress(mapPress(null))!),
  ...slidesFallback,
];

/* Sanity's hotspot is the point the editor marked as the subject, as 0 to 1
   fractions; centering the crop on it keeps that point in frame. */
function toFocus(image: unknown): string {
  const hotspot =
    isRecord(image) && isRecord(image.hotspot) ? image.hotspot : null;
  const x = typeof hotspot?.x === "number" ? hotspot.x : 0.5;
  const y = typeof hotspot?.y === "number" ? hotspot.y : 0.5;
  return `${Math.round(x * 100)}% ${Math.round(y * 100)}%`;
}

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
            focus: toFocus(slide.image),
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
