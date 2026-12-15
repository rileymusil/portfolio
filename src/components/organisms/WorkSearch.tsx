"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PHOTO_CATEGORIES } from "@/lib/photography";
import { buildSearchIndex, searchWork, type SearchItem } from "@/lib/search";
import { getPhotoSessions, getVideoProjects } from "@/lib/sanity/queries";
import { VIDEO_CATEGORIES } from "@/lib/video";

async function loadIndex(): Promise<SearchItem[]> {
  const [videos, sessions] = await Promise.all([
    Promise.all(VIDEO_CATEGORIES.map((category) => getVideoProjects(category))),
    Promise.all(PHOTO_CATEGORIES.map((category) => getPhotoSessions(category))),
  ]);
  return buildSearchIndex(videos.flat(), sessions.flat());
}

export function WorkSearch() {
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");

  useEffect(() => {
    let cancelled = false;
    void loadIndex().then((index) => {
      if (!cancelled) {
        setItems(index);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /* Keep the query in the address bar so a search can be shared or
     returned to with the back button. */
  useEffect(() => {
    const url = new URL(window.location.href);
    if (query.trim()) {
      url.searchParams.set("q", query);
    } else {
      url.searchParams.delete("q");
    }
    window.history.replaceState(window.history.state, "", url);
  }, [query]);

  const results = useMemo(
    () => (items ? searchWork(items, query) : []),
    [items, query],
  );
  const searching = query.trim().length > 0;

  return (
    <div className="mx-auto max-w-4xl">
      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="work-search" className="sr-only">
          Search videos and photo galleries
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-[#8a9bb0]"
            aria-hidden="true"
          />
          <input
            id="work-search"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try Wellspring, Director or wedding"
            className="focus:border-brand-mid focus:ring-brand-mid/20 w-full rounded-lg border border-[#d5dbe2] bg-white py-3.5 pr-4 pl-12 font-sans text-base text-[#222] shadow-sm outline-none placeholder:text-[#9aa5b1] focus:ring-2"
          />
        </div>
      </form>

      <div aria-live="polite" className="mt-8">
        {searching && items === null ? (
          <p className="font-sans text-[#5a6a7a]">Loading your work…</p>
        ) : null}
        {searching && items !== null ? (
          <p className="mb-6 font-sans text-sm text-[#5a6a7a]">
            {results.length === 0
              ? `Nothing matches "${query.trim()}".`
              : `${results.length} ${results.length === 1 ? "result" : "results"}`}
          </p>
        ) : null}
      </div>

      {results.length > 0 ? (
        <ul
          id="work-search-results"
          aria-label="Search results"
          className="m-0 grid list-none gap-4 p-0"
        >
          {results.map((item) => (
            <li key={`${item.kind}-${item.id}`}>
              <Link
                href={item.href}
                className="group flex items-center gap-4 rounded-lg border border-[#e3e8ee] bg-white p-3 no-underline transition hover:border-[#c5ced8] hover:shadow-sm"
              >
                <div className="bg-brand-navy aspect-video w-28 shrink-0 overflow-hidden rounded sm:w-40">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt=""
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <p className="group-hover:text-brand-mid m-0 font-serif text-lg leading-snug text-[#222]">
                    {item.title}
                  </p>
                  <p className="m-0 mt-1 font-sans text-sm text-[#5a6a7a]">
                    {item.section}
                    {item.client ? ` · For ${item.client}` : ""}
                  </p>
                  {item.tags.length > 0 ? (
                    <p className="m-0 mt-1 hidden font-sans text-xs tracking-wide text-[#8a9bb0] uppercase sm:block">
                      {item.tags.join(" · ")}
                    </p>
                  ) : null}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
