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

/* Riley's gear list (December 2026), shown until gear is added in Sanity.
   Studio's "Fill in starting content" copies it into Gear Collection drafts
   so photos and stories can be added there. Specs and photos are the makers'
   own (Canon's from the Canon Camera Museum). */
export const gearStarterList: Array<
  Pick<GearItem, "name" | "category" | "specs"> & {
    /** Maker's product photo in public/gear, on a white 4:5 card. */
    image?: string;
  }
> = [
  {
    name: "Canon EOS M",
    image: "/gear/canon-eos-m.jpg",
    category: "Cameras",
    specs:
      "Mirrorless, 18 MP APS-C sensor, 1080p video. Runs Magic Lantern, which adds RAW video recording, focus peaking, zebras, false color, histograms and an intervalometer.",
  },
  {
    name: "Canon EOS Rebel T1i",
    image: "/gear/canon-eos-rebel-t1i.jpg",
    category: "Cameras",
    specs:
      "DSLR, 15.1 MP APS-C sensor, 1080p video. Runs Magic Lantern, which adds manual exposure control in video, focus peaking, zebras, false color, histograms and an intervalometer.",
  },
  {
    name: "GoPro HERO",
    image: "/gear/gopro-hero.jpg",
    category: "Cameras",
    specs:
      "Action camera, 1080p video at 30 fps, 5 MP photos, waterproof housing",
  },
  {
    name: "Canon F-1",
    image: "/gear/canon-f-1.jpg",
    category: "Cameras",
    specs:
      "35mm film SLR, Canon FD mount, mechanical shutter from 1 s to 1/2000 s",
  },
  {
    name: "Sony Cyber-shot DSC-H300",
    image: "/gear/sony-dsc-h300.jpg",
    category: "Cameras",
    specs: "Bridge camera, 20.1 MP sensor, 35x optical zoom, 720p video",
  },
  {
    name: "Sony DCR-TRV725E",
    image: "/gear/sony-dcr-trv725e.jpg",
    category: "Cameras",
    specs:
      "Digital8 camcorder, 18x optical zoom, also plays Hi8 and Video8 tapes",
  },
  {
    name: "Sony DCR-TRV17E",
    image: "/gear/sony-dcr-trv17e.jpg",
    category: "Cameras",
    specs:
      "MiniDV camcorder, Carl Zeiss 10x optical zoom, NightShot, 3.5-inch LCD",
  },
  {
    name: "Canon EF 50mm f/1.8 STM",
    image: "/gear/canon-ef-50mm-f1-8-stm.jpg",
    category: "Lenses",
    specs: "Prime lens, 50mm, f/1.8, STM autofocus",
  },
  {
    name: "Canon EF-S 18-55mm f/3.5-5.6 IS II",
    image: "/gear/canon-ef-s-18-55mm-is-ii.jpg",
    category: "Lenses",
    specs: "Zoom lens, 18-55mm, f/3.5-5.6, image stabilization",
  },
  {
    name: "Canon EF-S 55-250mm f/4-5.6 IS STM",
    image: "/gear/canon-ef-s-55-250mm-is-stm.jpg",
    category: "Lenses",
    specs: "Telephoto zoom, 55-250mm, f/4-5.6, image stabilization",
  },
  {
    name: "Yongnuo YN 35mm f/2",
    image: "/gear/yongnuo-yn-35mm-f2.jpg",
    category: "Lenses",
    specs: "Prime lens, 35mm, f/2, Canon EF mount",
  },
  {
    name: "Canon FD 28mm f/2.8",
    image: "/gear/canon-fd-28mm-f2-8.jpg",
    category: "Lenses",
    specs: "Manual focus prime lens, 28mm, f/2.8, Canon FD mount",
  },
  {
    name: "Canon FD 70-150mm f/4.5",
    image: "/gear/canon-fd-70-150mm-f4-5.jpg",
    category: "Lenses",
    specs: "Manual focus zoom lens, 70-150mm, f/4.5, Canon FD mount",
  },
  {
    name: "SmallRig Forevala S20",
    image: "/gear/smallrig-forevala-s20.jpg",
    category: "Audio",
    specs: "On-camera microphone",
  },
  {
    name: "Blue Yeti",
    image: "/gear/blue-yeti.jpg",
    category: "Audio",
    specs: "USB condenser microphone with four pickup patterns",
  },
  {
    name: "Blue Snowball iCE",
    image: "/gear/blue-snowball-ice.jpg",
    category: "Audio",
    specs: "USB condenser microphone",
  },
  {
    name: "Zoom H6",
    image: "/gear/zoom-h6.jpg",
    category: "Audio",
    specs: "Portable recorder, up to six tracks, swappable mic capsules",
  },
  {
    name: "Audio-Technica AT2005USB",
    image: "/gear/audio-technica-at2005usb.jpg",
    category: "Audio",
    specs: "Dynamic microphone with USB and XLR outputs",
  },
  {
    name: "Neewer KM19",
    image: "/gear/neewer-km19.jpg",
    category: "Audio",
    specs:
      "Wireless lavalier mic kit, two clip-on transmitters and a USB-C receiver, 2.4 GHz, charging case",
  },
];

export const gearFallback: GearItem[] = gearStarterList.map(
  ({ image, ...item }, index) => ({
    ...item,
    id: `starter-gear-${index + 1}`,
    photo: image ? { thumbUrl: image, fullUrl: image, alt: item.name } : null,
    story: [],
    usedOn: [],
    placeholder: false,
  }),
);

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

/* Sanity's order field sorts the list; with nothing in Sanity yet, Riley's
   starter list shows. */
export function mapGearItems(docs: unknown): GearItem[] {
  const items = (Array.isArray(docs) ? docs : []).flatMap((doc) => {
    const item = mapGearItem(doc);
    return item ? [item] : [];
  });
  return items.length ? items : gearFallback;
}
