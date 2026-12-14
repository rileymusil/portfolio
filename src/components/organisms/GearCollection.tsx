"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { GearIcon } from "@/components/atoms/GearIcon";
import { GearCard } from "@/components/molecules/GearCard";
import { PortableDescription } from "@/components/molecules/PortableDescription";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { GEAR_CATEGORIES } from "@/lib/gear";
import type { GearItem } from "@/lib/sanity/types";

interface GearCollectionProps {
  items: GearItem[];
}

const SWIPE_DISTANCE = 50;

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

export function GearCollection({ items }: GearCollectionProps) {
  const [filter, setFilter] = useState<string | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  /* Chips only for categories that have something in them, and only when
     there is more than one, so a short list stays uncluttered. */
  const categories = GEAR_CATEGORIES.filter((category) =>
    items.some((item) => item.category === category),
  );
  const visible = filter
    ? items.filter((item) => item.category === filter)
    : items;
  const active = openIndex !== null ? (visible[openIndex] ?? null) : null;

  function step(direction: number): void {
    setOpenIndex((current) =>
      current === null || visible.length === 0
        ? current
        : (current + direction + visible.length) % visible.length,
    );
  }

  useEffect(() => {
    if (openIndex === null) {
      return;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "ArrowLeft") {
        step(-1);
      }
      if (event.key === "ArrowRight") {
        step(1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex, visible.length]);

  function onTouchStart(event: React.TouchEvent): void {
    const touch = event.touches[0];
    touchStart.current = touch ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function onTouchEnd(event: React.TouchEvent): void {
    const start = touchStart.current;
    const touch = event.changedTouches[0];
    touchStart.current = null;
    if (!start || !touch) {
      return;
    }
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    /* Mostly sideways only, so scrolling the story panel isn't a swipe. */
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy) * 1.5) {
      step(dx < 0 ? 1 : -1);
    }
  }

  const navButton =
    "hover:bg-brand-mid flex size-11 shrink-0 items-center justify-center rounded-full border border-[#ddd] bg-white text-[#333] hover:text-white";

  return (
    <>
      {categories.length > 1 ? (
        <div
          className="mb-8 flex flex-wrap justify-center gap-2"
          role="group"
          aria-label="Filter by category"
        >
          {[null, ...categories].map((category) => {
            const selected = filter === category;
            return (
              <button
                key={category ?? "all"}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(category)}
                className={`rounded-full border px-4 py-1.5 font-sans text-[0.85rem] transition ${
                  selected
                    ? "border-primary bg-primary text-white"
                    : "text-primary border-[#cfd6dc] bg-white hover:border-[#9aa6b0]"
                }`}
              >
                {category ?? "All"}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-4 sm:gap-[22px] lg:grid-cols-4">
        {visible.map((item, index) => (
          <GearCard
            key={item.id}
            item={item}
            onOpen={() => setOpenIndex(index)}
          />
        ))}
      </div>

      <Dialog
        open={active !== null}
        onOpenChange={(open) => {
          if (!open) {
            setOpenIndex(null);
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          overlayClassName="z-[9500] bg-[rgba(10,14,18,0.97)]"
          className="top-0 left-0 z-[9500] flex h-svh w-screen max-w-none translate-x-0 translate-y-0 items-center justify-center gap-4 border-0 bg-transparent p-3 shadow-none sm:max-w-none md:p-6"
          aria-describedby={undefined}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <DialogTitle className="sr-only">
            {active?.name ?? "Gear"}
          </DialogTitle>
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            aria-label="Close gear viewer"
            onClick={() => setOpenIndex(null)}
          />
          <button
            type="button"
            onClick={() => setOpenIndex(null)}
            className="absolute top-4 right-4 z-2 flex size-[42px] items-center justify-center rounded-full border border-white/40 text-white hover:bg-white/20 md:top-5 md:right-6"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => step(-1)}
            className={`${navButton} relative z-1 hidden md:flex`}
            aria-label="Previous item"
          >
            <ChevronLeft className="size-5" />
          </button>

          {active ? (
            <div className="relative z-1 mt-12 flex max-h-[calc(100svh-4.5rem)] w-full max-w-[1100px] min-w-0 flex-col overflow-y-auto rounded-md bg-white shadow-2xl md:mt-0 md:max-h-[86vh] md:flex-row md:overflow-hidden">
              <div className="flex shrink-0 items-center justify-center bg-[#0f1418] md:w-[58%]">
                {active.photo ? (
                  <img
                    src={active.photo.fullUrl}
                    alt={active.photo.alt}
                    decoding="async"
                    className="max-h-[42svh] w-auto max-w-full object-contain md:max-h-[86vh]"
                  />
                ) : (
                  <div className="flex aspect-[16/9] w-full items-center justify-center md:aspect-[4/3]">
                    <GearIcon
                      category={active.category}
                      className="size-24 text-white/50"
                    />
                  </div>
                )}
              </div>
              <div className="flex min-w-0 flex-1 flex-col px-6 py-6 md:overflow-y-auto md:px-8 md:py-8">
                <p className="text-[0.85rem] text-[#777]">{active.category}</p>
                <h2 className="text-primary mt-1 font-serif text-[1.6rem] leading-snug">
                  {active.name}
                </h2>
                {active.specs ? (
                  <p className="mt-2 text-[0.95rem] text-[#555]">
                    {active.specs}
                  </p>
                ) : null}
                {active.story.length ? (
                  <div className="mt-6">
                    <h3 className="text-primary font-serif text-[1.1rem]">
                      The story
                    </h3>
                    <div className="mt-2 space-y-3 text-[0.98rem] leading-[1.75] text-[#4a4a4a] [&_a]:underline">
                      <PortableDescription value={active.story} />
                    </div>
                  </div>
                ) : null}
                {active.usedOn.length ? (
                  <div className="mt-6">
                    <h3 className="text-primary font-serif text-[1.1rem]">
                      Used on
                    </h3>
                    <ul className="mt-2 space-y-1">
                      {active.usedOn.map((link) => (
                        <li key={`${link.href}-${link.label}`}>
                          {isExternal(link.href) ? (
                            <a
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline underline-offset-4"
                            >
                              {link.label}
                            </a>
                          ) : (
                            <Link
                              href={link.href}
                              className="text-primary underline underline-offset-4"
                            >
                              {link.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="mt-auto flex items-center justify-between gap-3 pt-6 md:justify-end">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    className={`${navButton} md:hidden`}
                    aria-label="Previous item"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <p className="font-sans text-[0.85rem] text-[#777]">
                    {(openIndex ?? 0) + 1} / {visible.length}
                  </p>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    className={`${navButton} md:hidden`}
                    aria-label="Next item"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => step(1)}
            className={`${navButton} relative z-1 hidden md:flex`}
            aria-label="Next item"
          >
            <ChevronRight className="size-5" />
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
