"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { FallbackImage } from "@/components/atoms/FallbackImage";
import { useEffect, useRef, useState } from "react";
import { getHomeSlides } from "@/lib/sanity/queries";
import type { HomeSlide } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

interface RecentCarouselProps {
  initial: HomeSlide[];
}

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/* How long each slide stays before the carousel moves on by itself. */
const AUTO_ADVANCE_MS = 10000;

function isSanity(url: string): boolean {
  return url.startsWith("https://cdn.sanity.io/");
}

/* Every slide shares one card layout (image, tag, headline, one line, one
   button) so slides can be swapped in Sanity without a redesign. The track is
   a native scroll-snap row, so swiping works on phones without a library. */
export function RecentCarousel({ initial }: RecentCarouselProps) {
  const [slides, setSlides] = useState<HomeSlide[]>(initial);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const track = useRef<HTMLDivElement>(null);

  /* Prerendered with the build's slides, then refreshed so a new article or
     slide published in Sanity shows without a rebuild. */
  useEffect(() => {
    let cancelled = false;
    void getHomeSlides().then((latest) => {
      if (!cancelled && JSON.stringify(latest) !== JSON.stringify(initial)) {
        setSlides(latest);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [initial]);

  useEffect(() => {
    const element = track.current;
    if (!element) {
      return;
    }
    function onScroll(): void {
      if (!element) {
        return;
      }
      setActive(Math.round(element.scrollLeft / element.clientWidth));
    }
    element.addEventListener("scroll", onScroll, { passive: true });
    return () => element.removeEventListener("scroll", onScroll);
  }, []);

  function goTo(index: number): void {
    const element = track.current;
    if (!element) {
      return;
    }
    const next = (index + slides.length) % slides.length;
    element.scrollTo({ left: next * element.clientWidth, behavior: "smooth" });
  }

  /* Moves to the next slide every few seconds. The timer restarts whenever
     the slide changes, so a manual swipe or click gets the full time too. It
     holds while a finger is on the carousel, while keyboard focus is inside it,
     while the tab is hidden, and for anyone who has asked their device to
     reduce motion. It does not hold on mouse hover: the card fills most of the
     screen, so a resting mouse stopped it, and phones report a tap as a hover
     that never ends, which stopped it after the first tap. */
  useEffect(() => {
    if (paused || slides.length < 2) {
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const id = window.setTimeout(() => {
      if (document.visibilityState === "visible") {
        goTo(active + 1);
      }
    }, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, paused, slides.length]);

  if (!slides.length) {
    return null;
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Recent"
      className="bg-white px-5 py-14 md:py-20"
      onFocus={(event) => {
        /* Only keyboard focus pauses. A mouse click on an arrow or dot also
           focuses that button, and it keeps focus until the visitor clicks
           somewhere else, so pausing on it stopped the carousel for good. */
        if (event.target.matches(":focus-visible")) {
          setPaused(true);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setPaused(false);
        }
      }}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="mx-auto max-w-[1100px]">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-primary font-serif text-[2rem] font-bold md:text-[2.4rem]">
            Recent
          </h2>
          {slides.length > 1 ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => goTo(active - 1)}
                aria-label="Previous slide"
                className="border-border text-primary hover:bg-primary flex size-10 items-center justify-center rounded-full border transition hover:text-white"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => goTo(active + 1)}
                aria-label="Next slide"
                className="border-border text-primary hover:bg-primary flex size-10 items-center justify-center rounded-full border transition hover:text-white"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>
            </div>
          ) : null}
        </div>

        <div
          ref={track}
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto scroll-smooth [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((slide, index) => {
            const external = isExternal(slide.buttonHref);
            return (
              <article
                key={`${slide.headline}-${index}`}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}`}
                className="bg-brand-navy grid w-full shrink-0 snap-start grid-cols-[minmax(0,1fr)] overflow-hidden rounded-[8px] text-white md:grid-cols-[3fr_2fr]"
              >
                <div className="bg-brand-mid relative aspect-[16/10] md:aspect-auto md:min-h-[420px]">
                  {slide.image ? (
                    <FallbackImage
                      src={slide.image.url}
                      alt={slide.image.alt}
                      fill
                      className="object-cover"
                      style={{ objectPosition: slide.focus }}
                      sizes="(max-width: 768px) 100vw, 660px"
                      priority={index === 0}
                      unoptimized={!isSanity(slide.image.url)}
                    />
                  ) : null}
                </div>
                <div className="flex flex-col justify-center gap-4 p-7 md:p-10">
                  {slide.tag ? (
                    <p className="w-fit rounded-full border border-white/30 px-3 py-1 text-[0.72rem] font-semibold tracking-[0.14em] text-[#d9c39b] uppercase">
                      {slide.tag}
                    </p>
                  ) : null}
                  <h3 className="font-serif text-[1.6rem] leading-tight md:text-[2rem]">
                    {slide.headline}
                  </h3>
                  {slide.text ? (
                    <p className="text-[1rem] leading-[1.7] text-white/75">
                      {slide.text}
                    </p>
                  ) : null}
                  {external ? (
                    <a
                      href={slide.buttonHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary mt-2 w-fit rounded-full bg-white px-7 py-3 font-semibold transition hover:bg-[#f4f1ea]"
                    >
                      {slide.buttonLabel}
                    </a>
                  ) : (
                    <Link
                      href={slide.buttonHref}
                      className="text-primary mt-2 w-fit rounded-full bg-white px-7 py-3 font-semibold transition hover:bg-[#f4f1ea]"
                    >
                      {slide.buttonLabel}
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {slides.length > 1 ? (
          <div className="mt-5 flex justify-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={`dot-${slide.headline}-${index}`}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === active}
                className={cn(
                  "h-2 rounded-full transition-all",
                  index === active ? "bg-primary w-6" : "w-2 bg-[#cfd6dc]",
                )}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
