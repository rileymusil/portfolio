"use client";

import { ClipboardPaste, ImagePlus, Loader2, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  loadRileyPhotos,
  matchRileyPhotos,
} from "@/lib/vision-board/riley-photos";
import {
  searchPhotos,
  type PhotoResult,
  type SearchPage,
} from "@/lib/vision-board/search";

interface PhotosPanelProps {
  onFiles: (files: File[]) => void;
  onPasteClick: () => void;
  onPick: (photo: PhotoResult) => void;
  pickingId: string | null;
}

const IDEAS = [
  "beach sunset",
  "road trip",
  "lake",
  "mountains",
  "paris",
  "gym",
  "healthy food",
  "puppy",
  "new car",
  "cozy home",
  "graduation",
  "camera",
  "fireworks",
  "money",
];

export function PhotosPanel({
  onFiles,
  onPasteClick,
  onPick,
  pickingId,
}: PhotosPanelProps) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [page, setPage] = useState(1);
  const [results, setResults] = useState<PhotoResult[]>([]);
  const [source, setSource] = useState<SearchPage["source"] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!submitted) {
      return;
    }
    const controller = new AbortController();
    /* Riley's own matching photos lead the first page. */
    const mine =
      page === 1
        ? loadRileyPhotos().then((photos) =>
            matchRileyPhotos(photos, submitted),
          )
        : Promise.resolve([]);
    Promise.all([
      searchPhotos(submitted, page, controller.signal).catch((err: unknown) => {
        if ((err as Error).name === "AbortError") {
          throw err;
        }
        return null;
      }),
      mine,
    ])
      .then(([data, own]) => {
        if (!data && !own.length) {
          throw new Error("Search failed");
        }
        const found = data?.results ?? [];
        setResults((list) =>
          page === 1 ? [...own, ...found] : [...list, ...found],
        );
        setHasMore(data?.hasMore ?? false);
        setSource(data?.source ?? null);
      })
      .catch((err: unknown) => {
        if ((err as Error).name !== "AbortError") {
          setError("Search isn't working right now. Try again in a minute.");
        }
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [submitted, page]);

  function run(term: string) {
    const trimmed = term.trim();
    if (!trimmed) {
      return;
    }
    setQuery(trimmed);
    if (trimmed === submitted && page === 1 && !error) {
      return;
    }
    setResults([]);
    setPage(1);
    setError("");
    setLoading(true);
    setSubmitted(trimmed);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          className="bg-primary flex items-center justify-center gap-2 rounded-md px-3 py-3 text-sm font-semibold text-white transition hover:opacity-90"
        >
          <ImagePlus className="size-4" aria-hidden="true" />
          Upload
        </button>
        <button
          type="button"
          onClick={onPasteClick}
          className="border-primary text-primary hover:bg-muted flex items-center justify-center gap-2 rounded-md border px-3 py-3 text-sm font-semibold transition"
        >
          <ClipboardPaste className="size-4" aria-hidden="true" />
          Paste
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            event.target.value = "";
            if (files.length) {
              onFiles(files);
            }
          }}
        />
      </div>
      <p className="text-muted-foreground -mt-2 text-[0.8rem] leading-snug">
        You can also drop photos on the board or press Ctrl+V. Your photos stay
        on your device.
      </p>

      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          run(query);
        }}
        className="flex gap-2"
      >
        <label htmlFor="vb-search" className="sr-only">
          Search for photos
        </label>
        <input
          id="vb-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search photos"
          className="border-input focus:border-primary min-w-0 flex-1 rounded-md border bg-white px-3 py-2.5 text-[16px] outline-none md:text-sm"
        />
        <button
          type="submit"
          aria-label="Search"
          className="bg-primary flex size-11 shrink-0 items-center justify-center rounded-md text-white"
        >
          <Search className="size-4" aria-hidden="true" />
        </button>
      </form>

      {!submitted ? (
        <div className="flex flex-wrap gap-1.5">
          {IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => run(idea)}
              className="text-primary hover:bg-muted rounded-full border bg-white px-3 py-1 text-[0.8rem]"
            >
              {idea}
            </button>
          ))}
        </div>
      ) : null}

      {error ? <p className="text-sm text-[#b3261e]">{error}</p> : null}

      {results.length ? (
        <div className="grid grid-cols-3 gap-1.5">
          {results.map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onPick(photo)}
              title={photo.credit}
              className="group bg-muted relative aspect-square overflow-hidden rounded"
            >
              <img
                src={photo.thumb}
                alt=""
                loading="lazy"
                className="size-full object-cover transition group-hover:scale-105"
              />
              {photo.mine ? (
                <span className="bg-primary/85 absolute inset-x-0 bottom-0 px-1 py-0.5 text-center text-[0.62rem] font-semibold text-white">
                  Riley Musil
                </span>
              ) : null}
              {pickingId === photo.id ? (
                <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                  <Loader2
                    className="size-6 animate-spin text-white"
                    aria-hidden="true"
                  />
                </span>
              ) : null}
              <span className="sr-only">Use photo by {photo.credit}</span>
            </button>
          ))}
        </div>
      ) : null}

      {submitted && !loading && !results.length && !error ? (
        <p className="text-muted-foreground text-sm">
          No photos for that one. Try another word.
        </p>
      ) : null}

      {loading ? (
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Searching
        </p>
      ) : hasMore ? (
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setPage((value) => value + 1);
          }}
          className="text-primary hover:bg-muted rounded-md border bg-white py-2 text-sm font-semibold"
        >
          More photos
        </button>
      ) : null}

      {source && results.length ? (
        <p className="text-muted-foreground text-[0.75rem]">
          Photos from {source}
        </p>
      ) : null}
    </div>
  );
}
