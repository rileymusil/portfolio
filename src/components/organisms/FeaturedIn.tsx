import { ArrowUpRight } from "lucide-react";
import { formatFullDate } from "@/lib/about-timeline";
import type { AboutPressItem } from "@/lib/sanity/types";

interface FeaturedInProps {
  press: AboutPressItem[];
}

/* Every press entry, newest first, directly under the hero. */
export function FeaturedIn({ press }: FeaturedInProps) {
  if (!press.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="featured-in"
      className="border-b border-[#e6dcc8] bg-[#f7f3ec] px-[5%] py-6"
    >
      <div className="mx-auto flex max-w-[1100px] flex-col gap-3 md:flex-row md:gap-10">
        <h2
          id="featured-in"
          className="text-brass shrink-0 pt-1 text-[0.72rem] font-semibold tracking-[0.2em] uppercase"
        >
          Featured in
        </h2>
        <ul className="flex-1 divide-y divide-[#e6dcc8]">
          {press.map((item) => {
            const content = (
              <>
                <span className="text-primary font-serif text-[1.02rem] font-bold">
                  {item.outlet}
                </span>
                {item.date ? (
                  <span className="text-[0.85rem] text-[#777]">
                    {formatFullDate(item.date)}
                  </span>
                ) : null}
                <span className="flex-1 text-[0.95rem] text-[#444]">
                  {item.headline}
                </span>
                {item.url ? (
                  <ArrowUpRight
                    className="text-primary group-hover:text-brass size-4 shrink-0"
                    aria-hidden="true"
                  />
                ) : null}
              </>
            );
            const rowClass =
              "flex flex-col gap-1 py-2 first:pt-0 last:pb-0 md:flex-row md:items-baseline md:gap-5";
            return (
              <li key={`${item.outlet}-${item.headline}`}>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group ${rowClass}`}
                  >
                    {content}
                  </a>
                ) : (
                  <div className={rowClass}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
