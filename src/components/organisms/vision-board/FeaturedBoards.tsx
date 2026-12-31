"use client";

import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  SUBMIT_EVENT,
  galleryEnabled,
  loadGallery,
  type GalleryBoard,
} from "@/lib/vision-board/gallery";

/* Boards Riley approved, under the maker. Hidden until there's at least
   one, or when the gallery isn't set up. */
export function FeaturedBoards() {
  const [boards, setBoards] = useState<GalleryBoard[]>([]);
  const [open, setOpen] = useState<GalleryBoard | null>(null);

  useEffect(() => {
    if (!galleryEnabled()) return;
    let live = true;
    loadGallery()
      .then((list) => {
        if (live) setBoards(list);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  if (!boards.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-boards"
      className="mx-auto mt-12 max-w-[1400px]"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="featured-boards" className="font-serif text-3xl">
            Featured boards
          </h2>
          <p className="text-muted-foreground mt-1">
            Boards people made here and sent in.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            window.dispatchEvent(new Event(SUBMIT_EVENT));
          }}
          className="border-primary text-primary hover:bg-muted flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold"
        >
          <Send className="size-4" aria-hidden="true" />
          Send yours
        </button>
      </div>
      <div className="columns-2 gap-3 md:columns-3 lg:columns-4">
        {boards.map((board) => (
          <button
            key={board.id}
            type="button"
            onClick={() => setOpen(board)}
            className="mb-3 block w-full break-inside-avoid overflow-hidden rounded-md bg-white shadow transition hover:shadow-lg"
          >
            <img
              src={board.src}
              alt={board.name ? `${board.name}'s board` : "A vision board"}
              loading="lazy"
              referrerPolicy="no-referrer"
              className="block w-full"
            />
            {board.name ? (
              <span className="block px-3 py-2 text-left text-sm font-semibold">
                {board.name}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      <Dialog
        open={Boolean(open)}
        onOpenChange={(next) => !next && setOpen(null)}
      >
        <DialogContent
          overlayClassName="z-[1200]"
          className="z-[1201] w-[calc(100vw-1.5rem)] max-w-5xl p-3 sm:max-w-5xl sm:p-4"
        >
          <DialogTitle className="font-serif text-xl">
            {open?.name ? `${open.name}'s board` : "Featured board"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            A larger view of this board.
          </DialogDescription>
          {open ? (
            <img
              src={open.full}
              alt=""
              referrerPolicy="no-referrer"
              className="max-h-[78dvh] w-full rounded object-contain"
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
