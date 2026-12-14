import type { PortableTextBlock } from "@portabletext/types";
import { isGearCategory } from "@/lib/gear";
import { sizedSanityImageUrl } from "@/lib/sanity/image";
import type { AboutLink, GearItem, GearPhoto } from "@/lib/sanity/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function story(text: string): PortableTextBlock[] {
  return [
    {
      _type: "block",
      _key: "story",
      style: "normal",
      markDefs: [],
      children: [{ _type: "span", _key: "story-text", text, marks: [] }],
    },
  ];
}

/* Shown only until the first real gear item is added in Sanity. They are
   labeled as samples and name no actual gear. */
export const gearPlaceholders: GearItem[] = [
  {
    id: "placeholder-camera",
    name: "Sample item: camera",
    category: "Cameras",
    photo: null,
    specs: "Placeholder. Your camera's key specs go here.",
    story: story(
      "Placeholder. This is where the story goes: where you got it, a shoot you remember, and why it matters. Add your real gear in Studio under Gear Collection and these samples disappear.",
    ),
    usedOn: [],
    placeholder: true,
  },
  {
    id: "placeholder-lens",
    name: "Sample item: lens",
    category: "Lenses",
    photo: null,
    specs: "Placeholder. Focal length and aperture go here.",
    story: story("Placeholder story for a lens."),
    usedOn: [],
    placeholder: true,
  },
  {
    id: "placeholder-audio",
    name: "Sample item: microphone",
    category: "Audio",
    photo: null,
    specs: "Placeholder. Mic type goes here.",
    story: story("Placeholder story for a microphone."),
    usedOn: [],
    placeholder: true,
  },
];

function toPhoto(value: unknown, name: string): GearPhoto | null {
  if (!isRecord(value)) {
    return null;
  }
  const url = asString(value.url);
  if (!url) {
    return null;
  }
  const lqip = asString(value.lqip);
  return {
    thumbUrl: sizedSanityImageUrl(url, "cover"),
    fullUrl: sizedSanityImageUrl(url, "lightbox"),
    alt: asString(value.alt) ?? name,
    ...(lqip ? { lqip } : {}),
  };
}

function toLinks(value: unknown): AboutLink[] {
  return (Array.isArray(value) ? value : [])
    .filter(isRecord)
    .flatMap((link) => {
      const label = asString(link.label);
      const href = asString(link.href);
      return label && href ? [{ label, href }] : [];
    });
}

export function mapGearItem(doc: unknown): GearItem | null {
  if (!isRecord(doc)) {
    return null;
  }
  const id = asString(doc._id);
  const name = asString(doc.name);
  if (!id || !name) {
    return null;
  }
  const category = asString(doc.category);
  return {
    id,
    name,
    category: isGearCategory(category) ? category : "Other",
    photo: toPhoto(doc.photo, name),
    specs: asString(doc.specs) ?? "",
    story: Array.isArray(doc.story)
      ? (doc.story.filter(isRecord) as unknown as PortableTextBlock[])
      : [],
    usedOn: toLinks(doc.usedOn),
    placeholder: false,
  };
}

/* Sanity's order field sorts the list; with nothing in Sanity yet, the labeled
   samples show so the layout can be reviewed. */
export function mapGearItems(docs: unknown): GearItem[] {
  const items = (Array.isArray(docs) ? docs : []).flatMap((doc) => {
    const item = mapGearItem(doc);
    return item ? [item] : [];
  });
  return items.length ? items : gearPlaceholders;
}
