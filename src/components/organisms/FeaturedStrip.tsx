import { ArrowDown, ArrowUpRight } from "lucide-react";
import type { AboutPressItem } from "@/lib/sanity/types";

interface FeaturedStripProps {
  item: AboutPressItem | null;
  spotlightId: string;
}

/* A slim band directly under the hero, so the press shows in the first screen. */
export function FeaturedStrip({ item, spotlightId }: FeaturedStripProps) {
  if (!item) {
    return null;
  }

  return (
    <aside
      aria-label="Featured press"
      className="border-b border-[#e6dcc8] bg-[#f7f3ec] px-[5%] py-5"
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-3 md:flex-row md:items-center md:gap-8">
        <p className="text-brass shrink-0 text-[0.7rem] font-semibold tracking-[0.22em] uppercase">
          As featured in
          <span className="text-primary ml-2 font-serif text-[1.05rem] font-bold tracking-normal normal-case">
            {item.outlet}
          </span>
        </p>
        <p className="flex-1 font-serif text-[0.98rem] text-[#4a4a4a] italic">
          {item.summary || item.headline}
        </p>
        <div className="text-primary flex shrink-0 gap-5 text-[0.85rem] font-semibold">
          <a
            href={`#${spotlightId}`}
            className="hover:text-brass inline-flex items-center gap-1"
          >
            See the exhibit <ArrowDown className="size-4" aria-hidden="true" />
          </a>
          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-brass inline-flex items-center gap-1"
            >
              Read the article{" "}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
