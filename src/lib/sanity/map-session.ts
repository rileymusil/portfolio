import { isPhotoCategory } from "@/lib/photography";
import { inferClient } from "@/lib/clients";
import { slugify, withSlugs } from "@/lib/project-slug";
import { sizedSanityImageUrl } from "@/lib/sanity/image";
import type {
  GalleryImage,
  PhotoSession,
  SanityPhotoDoc,
} from "@/lib/sanity/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

function toGalleryImage(
  url: string,
  alt: string,
  lqip: string | null,
): GalleryImage {
  return {
    alt,
    thumbUrl: sizedSanityImageUrl(url, "thumb"),
    coverUrl: sizedSanityImageUrl(url, "cover"),
    fullUrl: sizedSanityImageUrl(url, "lightbox"),
    ...(lqip ? { lqip } : {}),
  };
}

export function mapPhotoSession(doc: unknown): PhotoSession | null {
  if (!isRecord(doc)) {
    return null;
  }

  const id = asString(doc._id);
  const title = asString(doc.title);
  const category = asString(doc.category);
  const coverUrl = asString(doc.coverUrl);

  if (!id || !title || !category || !isPhotoCategory(category) || !coverUrl) {
    return null;
  }

  const photos = Array.isArray(doc.photos)
    ? doc.photos.flatMap((photo) => {
        if (!isRecord(photo)) {
          return [];
        }
        const url = asString(photo.url);
        if (!url) {
          return [];
        }
        return [
          toGalleryImage(
            url,
            asString(photo.alt) ?? title,
            asString(photo.lqip),
          ),
        ];
      })
    : [];

  return {
    id,
    slug: slugify(title),
    title,
    description: asString(doc.description) ?? "",
    category,
    cover: toGalleryImage(
      coverUrl,
      asString(doc.coverAlt) ?? title,
      asString(doc.coverLqip),
    ),
    photos,
    client:
      asString(doc.client) ?? inferClient(title, asString(doc.description)),
  };
}

export function mapPhotoSessions(docs: unknown[]): PhotoSession[] {
  return withSlugs(
    docs.flatMap((doc) => {
      const session = mapPhotoSession(doc);
      return session ? [session] : [];
    }),
  );
}

export function isSanityPhotoDoc(value: unknown): value is SanityPhotoDoc {
  return mapPhotoSession(value) !== null;
}
