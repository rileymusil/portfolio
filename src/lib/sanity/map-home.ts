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
    tag: "New",
    headline: "Create Your 2027 Vision Board",
    text: "Cut out photos, add words and stickers, then share your board to your Story.",
    buttonLabel: "Make yours",
    buttonHref: "/vision-board/",
    image: {
      url: "/vision-board/carousel.jpg",
      alt: "A 2027 vision board with cut-out photos, magazine letters and gold stickers",
    },
    focus: "50% 50%",
  },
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
    headline: "World Cup at Porky's Pub",
    text: "Photos I took during the 2026 World Cup at Porky's Pub.",
    buttonLabel: "View gallery",
    buttonHref: "/photography/creative/porky-s-pub/",
    image: {
      url: "https://cdn.sanity.io/images/b2rn9uez/production/ed8833131dcb9e80484d44f8a040f166923ea46a-2400x1600.jpg?w=1600&auto=format&q=82&fit=max",
      alt: "Porky's Pub during a World Cup match, with supercars on display above the crowd",
    },
    focus: "50% 50%",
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
