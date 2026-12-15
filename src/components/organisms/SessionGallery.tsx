"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { CopyLinkButton } from "@/components/atoms/CopyLinkButton";
import { SessionCard } from "@/components/molecules/SessionCard";
import { PhotoLightbox } from "@/components/organisms/PhotoLightbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { photoSessionPath } from "@/lib/project-links";
import type { PhotoSession } from "@/lib/sanity/types";
import { useProjectLink } from "@/lib/use-project-link";

export const GALLERY_DIALOG_ANIMATION_MS = 200;

interface SessionGalleryProps {
  sessions: PhotoSession[];
}

export function SessionGallery({ sessions }: SessionGalleryProps) {
  const [activeSession, setActiveSession] = useState<PhotoSession | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [thumbsReady, setThumbsReady] = useState(false);

  const photos = activeSession?.photos ?? [];
  const sessionOpen = Boolean(activeSession);
  const activeIndex = activeSession ? sessions.indexOf(activeSession) : -1;
  const category = sessions[0]?.category ?? "portraits";

  useProjectLink(
    sessions,
    activeIndex >= 0 ? activeIndex : null,
    useCallback(
      (index: number | null) =>
        setActiveSession(index === null ? null : (sessions[index] ?? null)),
      [sessions],
    ),
    `/photography/${category}/`,
    (item) => photoSessionPath(item.category, item.slug),
  );

  useEffect(() => {
    if (!sessionOpen) {
      setThumbsReady(false);
      return;
    }

    const timeoutId = window.setTimeout(() => {
      setThumbsReady(true);
    }, GALLERY_DIALOG_ANIMATION_MS);

    return () => window.clearTimeout(timeoutId);
  }, [sessionOpen]);

  if (sessions.length === 0) {
    return (
      <p className="col-span-full py-12 text-center font-sans text-[#888]">
        No photos yet.
      </p>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3">
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            title={session.title}
            client={session.client}
            coverUrl={session.cover.coverUrl}
            blurDataUrl={session.cover.lqip}
            photoCount={session.photos.length}
            onOpen={() => setActiveSession(session)}
          />
        ))}
      </div>

      <Dialog
        open={sessionOpen}
        onOpenChange={(open) => {
          if (!open && lightboxIndex === null) {
            setActiveSession(null);
          }
        }}
      >
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle className="font-serif text-[1.5rem]">
              {activeSession?.title}
            </DialogTitle>
            {activeSession?.client ? (
              <p className="text-muted-foreground text-sm">
                For {activeSession.client}
              </p>
            ) : null}
            {activeSession ? (
              <CopyLinkButton
                path={photoSessionPath(
                  activeSession.category,
                  activeSession.slug,
                )}
                className="text-primary w-fit"
              />
            ) : null}
            {activeSession?.description ? (
              <DialogDescription>{activeSession.description}</DialogDescription>
            ) : (
              <DialogDescription className="sr-only">
                Session gallery
              </DialogDescription>
            )}
          </DialogHeader>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
            {photos.map((photo, index) => (
              <button
                key={`${photo.thumbUrl}-${index}`}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="relative aspect-square overflow-hidden rounded-md bg-[#e8ecef]"
                aria-label={`${activeSession?.title} photo ${index + 1}`}
              >
                {thumbsReady ? (
                  <Image
                    src={photo.thumbUrl}
                    alt={photo.alt}
                    fill
                    decoding="async"
                    className="object-cover transition hover:scale-110"
                    sizes="150px"
                    placeholder={photo.lqip ? "blur" : "empty"}
                    blurDataURL={photo.lqip}
                  />
                ) : null}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <PhotoLightbox
        photos={photos}
        index={lightboxIndex}
        onIndexChange={setLightboxIndex}
      />
    </>
  );
}
