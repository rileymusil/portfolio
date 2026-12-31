import { photoSessionPath } from "@/lib/project-links";
import { getPhotoSessions } from "@/lib/sanity/queries";
import type { PhotoSession } from "@/lib/sanity/types";
import type { PhotoResult } from "@/lib/vision-board/search";

/* Riley's creative galleries show up first in the vision board search, so
   people can cut out his photos too. Only the Creative category is used,
   by Riley's choice. Search matches the gallery title and description plus
   these words, written per photo (keyed by the Sanity image id in the URL)
   because the photos have no alt text yet. A new photo without words here
   still matches on its gallery's title and description. */
export const PHOTO_KEYWORDS: Record<string, string[]> = {
  // Aquarium
  "29c0bb4d35deb510ad257801d355c03e65e18614": [
    "stingray",
    "ray",
    "fish",
    "ocean",
    "sea",
    "animal",
    "water",
  ],
  "4a5a147bb2befb870ea9bf0ed4e1a63ba3f6b4de": [
    "turtle",
    "animal",
    "reptile",
    "water",
    "nature",
  ],
  "3364d43695bc16d924633071371b88d68c9ed3de": [
    "turtle",
    "animal",
    "reptile",
    "water",
    "nature",
  ],
  "74612f173c16589176a73d6084ece37413f74c2a": [
    "snake",
    "animal",
    "reptile",
    "nature",
  ],
  // Porky's Pub
  "0848c0c2210df50d2070ac986d641280430db030": [
    "car",
    "supercar",
    "lamborghini",
    "wheel",
    "purple",
    "dream car",
    "luxury",
  ],
  ed8833131dcb9e80484d44f8a040f166923ea46a: [
    "car",
    "supercar",
    "ferrari",
    "bar",
    "restaurant",
    "soccer",
    "football",
    "sports",
    "party",
    "nightlife",
    "luxury",
  ],
  "91c592aac5a30f9e127414260bc6ddfa955bd371": [
    "number",
    "four",
    "neon",
    "lights",
    "bar",
    "night",
    "nightlife",
  ],
  "7582f1b95bea028e6df17133b0237d26c78a78fd": [
    "bar",
    "restaurant",
    "stools",
    "night",
    "nightlife",
    "food",
    "drinks",
  ],
  // Iowa Roadtrip
  e4e2eb235f2d4f837ce19f9d25ca0e82c8f8bc9d: [
    "sunset",
    "sunrise",
    "sky",
    "orange",
    "evening",
    "landscape",
    "nature",
  ],
  "4d004a3fece6fab37d65edcceceb8ab5d4d902bc": [
    "corn",
    "farm",
    "field",
    "summer",
    "walk",
    "camera",
    "photography",
    "countryside",
    "travel",
    "nature",
  ],
  e79509dbf434a7fd30982054beaaa566d6c71b33: [
    "tire",
    "wheel",
    "grass",
    "farm",
    "rustic",
    "old",
    "countryside",
  ],
  ada2cb7bbeade51902b4bb151cdc71f67aac9001: [
    "tractor",
    "farm",
    "john deere",
    "green",
    "countryside",
    "rustic",
  ],
  e61f62063712101cc4a5967552e5aae1f737b99a: [
    "airplane",
    "plane",
    "aviation",
    "old",
    "vintage",
    "barn",
    "flying",
    "travel",
  ],
  "38026fafb447fd8bd0b09ca192d0f2424830c48e": [
    "hat",
    "cap",
    "route 66",
    "phillips 66",
    "vintage",
    "retro",
    "gas station",
    "travel",
  ],
  d71ee0e451ddd9f288a2e4f016ab94003b15fdc2: [
    "lake",
    "water",
    "rocks",
    "shore",
    "blue",
    "nature",
    "calm",
  ],
  "0c2b7da9d4486a2077005ae4b967cc09cfdbf773": [
    "lake",
    "water",
    "path",
    "boat ramp",
    "summer",
    "nature",
    "travel",
  ],
  "0bb82d2f615a00c54e50bc1262ad69f994685dc3": [
    "rabbit",
    "bunny",
    "animal",
    "grass",
    "nature",
    "wildlife",
  ],
  b969ce1021fe345a916ed656de888b062b59e476: [
    "boat",
    "pontoon",
    "lake",
    "water",
    "summer",
    "friends",
    "vacation",
    "travel",
  ],
  a0d21e4c879fed1027b0ef4dd62fa2bc4df38fea: [
    "leaves",
    "plant",
    "tree",
    "forest",
    "green",
    "nature",
    "calm",
  ],
  "2e7399eb3d7cde7a4229cc394a6584ae1c6be09a": [
    "leaves",
    "plant",
    "tree",
    "forest",
    "green",
    "nature",
    "calm",
  ],
  dbf311a406f5a7c6adacd57b2adaf809be3d8ad8: [
    "cabin",
    "house",
    "home",
    "woods",
    "trees",
    "summer",
    "camping",
    "vacation",
    "nature",
  ],
};

function imageId(url: string): string {
  return (
    url.match(/image-([0-9a-f]{20,})-/)?.[1] ??
    url.match(/\/([0-9a-f]{20,})-\d+x\d+/)?.[1] ??
    ""
  );
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/* Plural and singular count as the same word: "cars" finds "car". */
function stem(word: string): string {
  return word.length > 3 && word.endsWith("s") && !word.endsWith("ss")
    ? word.slice(0, -1)
    : word;
}

const IGNORED = new Set([
  "the",
  "and",
  "for",
  "with",
  "photo",
  "photos",
  "picture",
  "image",
  "some",
  "took",
  "while",
]);

export interface RileyPhoto extends PhotoResult {
  text: string[];
}

export function toRileyPhotos(sessions: PhotoSession[]): RileyPhoto[] {
  return sessions.flatMap((session) =>
    session.photos.map((photo, index) => {
      const id = imageId(photo.fullUrl);
      const base = photo.fullUrl.split("?")[0];
      return {
        id: `riley-${id || `${session.id}-${index}`}`,
        thumb: `${base}?w=400&q=75&auto=format`,
        full: `${base}?w=1600&q=85&fm=jpg`,
        width: 1600,
        height: 1600,
        credit: `Riley Musil, ${session.title}`,
        link: photoSessionPath(session.category, session.slug),
        mine: true,
        text: [
          ...words(`${session.title} ${session.description} ${photo.alt}`),
          ...(PHOTO_KEYWORDS[id] ?? []).flatMap(words),
        ].map(stem),
      };
    }),
  );
}

/* Photos whose words include every meaningful word of the query, so
   "lake" finds the lake shots and "road trip" finds the Iowa gallery. */
export function matchRileyPhotos(
  photos: RileyPhoto[],
  query: string,
): PhotoResult[] {
  const terms = words(query)
    .filter((word) => word.length > 1 && !IGNORED.has(word))
    .map(stem);
  if (!terms.length) {
    return [];
  }
  return photos
    .filter((photo) =>
      terms.every((term) => photo.text.some((word) => word === term)),
    )
    .map(({ text: _text, ...photo }) => photo);
}

let cache: Promise<RileyPhoto[]> | null = null;

export function loadRileyPhotos(): Promise<RileyPhoto[]> {
  cache ??= getPhotoSessions("creative")
    .then(toRileyPhotos)
    .catch(() => {
      cache = null;
      return [];
    });
  return cache;
}
