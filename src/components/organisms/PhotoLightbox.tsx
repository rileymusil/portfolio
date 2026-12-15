"use client";

import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { GalleryImage } from "@/lib/sanity/types";

interface PhotoLightboxProps {
  photos: GalleryImage[];
  /** The photo on screen, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

function prefetchImage(url: string): void {
  const image = new window.Image();
  image.decoding = "async";
  image.src = url;
}

/* Full-screen photo viewer shared by the gallery pop-up and a session's own
   page. Arrow keys step through, Escape closes. */
export function PhotoLightbox({
  photos,
  index,
  onIndexChange,
}: PhotoLightboxProps) {
  const photo = index !== null && photos[index] ? photos[index] : null;

  function step(direction: number): void {
    if (index === null || photos.length === 0) {
      return;
    }
    onIndexChange((index + direction + photos.length) % photos.length);
  }

  useEffect(() => {
    if (index === null) {
      return;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onIndexChange(null);
      }
      if (event.key === "ArrowLeft" && index !== null) {
        onIndexChange((index - 1 + photos.length) % photos.length);
      }
      if (event.key === "ArrowRight" && index !== null) {
        onIndexChange((index + 1) % photos.length);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, photos.length, onIndexChange]);

  useEffect(() => {
    if (index === null || photos.length < 2) {
      return;
    }
    const next = photos[(index + 1) % photos.length];
    const previous = photos[(index - 1 + photos.length) % photos.length];
    if (next) {
      prefetchImage(next.fullUrl);
    }
    if (previous && previous !== next) {
      prefetchImage(previous.fullUrl);
    }
  }, [index, photos]);

  return (
    <Dialog
      open={index !== null}
      onOpenChange={(open) => {
        if (!open) {
          onIndexChange(null);
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        overlayClassName="z-[9500] bg-[rgba(10,14,18,0.97)]"
        className="top-0 left-0 z-[9500] flex h-svh w-screen max-w-none translate-x-0 translate-y-0 items-center justify-center gap-4 border-0 bg-transparent p-0 shadow-none sm:max-w-none"
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">Photo viewer</DialogTitle>
        <button
          type="button"
          className="absolute inset-0 cursor-default"
          aria-label="Close photo viewer"
          onClick={() => onIndexChange(null)}
        />
        <button
          type="button"
          onClick={() => onIndexChange(null)}
          className="absolute top-5 right-6 z-2 flex size-[42px] items-center justify-center rounded-full border border-white/40 text-white hover:bg-white/20"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => step(-1)}
          className="hover:bg-brand-mid relative z-1 flex size-11 shrink-0 items-center justify-center rounded-full border border-[#ddd] bg-white text-[#333] hover:text-white"
          aria-label="Previous photo"
        >
          <ChevronLeft className="size-5" />
        </button>
        {photo ? (
          <img
            src={photo.fullUrl}
            alt={photo.alt}
            decoding="async"
            className="relative z-1 mx-auto max-h-[84vh] max-w-full min-w-0 rounded-md object-contain shadow-2xl"
          />
        ) : null}
        <button
          type="button"
          onClick={() => step(1)}
          className="hover:bg-brand-mid relative z-1 flex size-11 shrink-0 items-center justify-center rounded-full border border-[#ddd] bg-white text-[#333] hover:text-white"
          aria-label="Next photo"
        >
          <ChevronRight className="size-5" />
        </button>
        <p className="pointer-events-none absolute bottom-6 font-sans text-white">
          {(index ?? 0) + 1} / {photos.length}
        </p>
      </DialogContent>
    </Dialog>
  );
}
