"use client";

import { ArrowUpRight, Expand } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { CopyLinkButton } from "@/components/atoms/CopyLinkButton";
import { PhotoLightbox } from "@/components/organisms/PhotoLightbox";
import { formatFullDate } from "@/lib/about-timeline";
import { EXHIBIT_PATH, exhibitPress } from "@/lib/exhibit";
import { getAboutPage } from "@/lib/sanity/queries";
import type {
  AboutExhibit,
  AboutPressItem,
  GalleryImage,
} from "@/lib/sanity/types";

export interface ExhibitPageData {
  exhibit: AboutExhibit;
  press: AboutPressItem[];
}

interface ExhibitPageProps {
  initial: ExhibitPageData;
}

/* Prerendered from Sanity at build, then refreshed in the browser like the
   About page, so edits to About Page > Press & Exhibit show up here too. */
export function ExhibitPage({ initial }: ExhibitPageProps) {
  const [data, setData] = useState<ExhibitPageData>(initial);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAboutPage()
      .then((about) => {
        const latest = { exhibit: about.exhibit, press: about.press };
        if (!cancelled && JSON.stringify(latest) !== JSON.stringify(initial)) {
          setData(latest);
        }
      })
      .catch((caught: unknown) => {
        const message =
          caught instanceof Error ? caught.message : "Unknown error";
        console.error(`Failed to refresh the exhibit page: ${message}`);
      });
    return () => {
      cancelled = true;
    };
  }, [initial]);

  const { exhibit } = data;
  const press = exhibitPress(data.press, exhibit.articleUrl);
  const lightboxPhotos: GalleryImage[] = exhibit.photos.map((photo) => ({
    alt: photo.alt,
    thumbUrl: photo.url,
    coverUrl: photo.url,
    fullUrl: photo.url,
    ...(photo.lqip ? { lqip: photo.lqip } : {}),
  }));

  return (
    <div className="mx-auto flex max-w-[1100px] flex-col gap-14 px-5 py-10 md:gap-20 md:py-16">
      <div className="flex flex-col items-center gap-5 text-center">
        <p className="max-w-[700px] text-[1.05rem] leading-[1.8] text-[#4a4a4a]">
          {exhibit.story}
        </p>
        <CopyLinkButton path={EXHIBIT_PATH} />
      </div>

      {exhibit.photos.length ? (
        <div className="flex flex-col gap-6 md:gap-8">
          {exhibit.photos.map((photo, index) => (
            <button
              key={photo.url}
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`View larger: ${photo.alt}`}
              className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-[6px] bg-[#e8ecef]"
            >
              <Image
                src={photo.url}
                alt={photo.alt}
                fill
                priority={index === 0}
                className="object-cover transition-transform duration-500 group-hover:scale-[1.015]"
                sizes="(max-width: 1100px) 100vw, 1060px"
                {...(photo.lqip
                  ? { placeholder: "blur" as const, blurDataURL: photo.lqip }
                  : {})}
              />
              <span
                className="absolute right-3 bottom-3 rounded-full bg-black/55 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                aria-hidden="true"
              >
                <Expand className="size-4" />
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {press.length ? (
        <section
          aria-labelledby="exhibit-press"
          className="mx-auto w-full max-w-[760px]"
        >
          <h2
            id="exhibit-press"
            className="text-primary mb-5 font-serif text-[1.8rem] font-bold"
          >
            Press
          </h2>
          <ul className="divide-y divide-[#e6dcc8] border-y border-[#e6dcc8]">
            {press.map((item) => (
              <li key={`${item.outlet}-${item.headline}`}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-4 py-5"
                >
                  <span className="flex flex-1 flex-col gap-1">
                    <span className="text-[0.88rem] text-[#777]">
                      {item.outlet}
                      {item.date ? `, ${formatFullDate(item.date)}` : ""}
                    </span>
                    <span className="text-primary group-hover:text-brass font-serif text-[1.2rem] leading-snug font-bold">
                      {item.headline}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="text-primary group-hover:text-brass mt-1 size-5 shrink-0"
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <PhotoLightbox
        photos={lightboxPhotos}
        index={open}
        onIndexChange={setOpen}
      />
    </div>
  );
}
