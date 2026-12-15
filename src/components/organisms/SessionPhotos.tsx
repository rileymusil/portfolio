"use client";

import Image from "next/image";
import { useState } from "react";
import { PhotoLightbox } from "@/components/organisms/PhotoLightbox";
import type { GalleryImage } from "@/lib/sanity/types";

interface SessionPhotosProps {
  title: string;
  photos: GalleryImage[];
}

/* A session's photos on its own page: a grid that opens the same full-screen
   viewer as the gallery pop-up. */
export function SessionPhotos({ title, photos }: SessionPhotosProps) {
  const [index, setIndex] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {photos.map((photo, photoIndex) => (
          <button
            key={`${photo.thumbUrl}-${photoIndex}`}
            type="button"
            onClick={() => setIndex(photoIndex)}
            className="relative aspect-square overflow-hidden rounded-md bg-[#e8ecef]"
            aria-label={`${title} photo ${photoIndex + 1}`}
          >
            <Image
              src={photo.coverUrl}
              alt={photo.alt}
              fill
              decoding="async"
              className="object-cover transition hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              placeholder={photo.lqip ? "blur" : "empty"}
              blurDataURL={photo.lqip}
            />
          </button>
        ))}
      </div>
      <PhotoLightbox photos={photos} index={index} onIndexChange={setIndex} />
    </>
  );
}
