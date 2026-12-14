import { ArrowUpRight } from "lucide-react";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import { formatFullDate } from "@/lib/about-timeline";
import type { AboutPressItem } from "@/lib/sanity/types";

interface PressRecognitionProps {
  press: AboutPressItem[];
  honors: string[];
}

export function PressRecognition({ press, honors }: PressRecognitionProps) {
  if (!press.length && !honors.length) {
    return null;
  }

  return (
    <FadeIn>
      <section aria-labelledby="press">
        <EditorialHeading
          id="press"
          eyebrow="Press & Recognition"
          title="In the news"
        />
        <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <ul className="divide-border border-border divide-y border-y">
            {press.map((item) => {
              const body = (
                <>
                  <p className="text-brass text-[0.7rem] font-semibold tracking-[0.2em] uppercase">
                    {item.outlet}
                    {item.date ? (
                      <span className="ml-3 font-normal tracking-normal text-[#999] normal-case">
                        {formatFullDate(item.date)}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-primary mt-2 flex items-start justify-between gap-4 font-serif text-[1.3rem] leading-snug">
                    {item.headline}
                    {item.url ? (
                      <ArrowUpRight
                        className="group-hover:text-brass mt-1 size-5 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    ) : null}
                  </p>
                  {item.summary ? (
                    <p className="mt-2 text-[0.92rem] leading-[1.7] text-[#666]">
                      {item.summary}
                    </p>
                  ) : null}
                </>
              );
              return (
                <li key={`${item.outlet}-${item.headline}`}>
                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block py-6"
                    >
                      {body}
                    </a>
                  ) : (
                    <div className="py-6">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {honors.length ? (
            <div>
              <h3 className="mb-4 text-[0.72rem] font-semibold tracking-[0.18em] text-[#777] uppercase">
                Honors &amp; activities
              </h3>
              <ul className="space-y-3">
                {honors.map((item) => (
                  <li
                    key={item}
                    className="border-l-2 border-[#d8dde2] pl-4 text-[0.92rem] leading-[1.6] text-[#555]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </section>
    </FadeIn>
  );
}
