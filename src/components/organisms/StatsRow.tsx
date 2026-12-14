import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutStat } from "@/lib/sanity/types";

interface StatsRowProps {
  stats: AboutStat[];
}

export function StatsRow({ stats }: StatsRowProps) {
  if (!stats.length) {
    return null;
  }

  return (
    <FadeIn>
      <section aria-label="At a glance">
        <dl className="border-border grid grid-cols-2 border-y lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={`${stat.value}-${stat.label}`}
              className={`flex flex-col-reverse px-4 py-8 text-center ${index % 2 === 1 ? "border-border border-l" : ""} ${index >= 2 ? "border-border border-t lg:border-t-0" : ""} ${index === 2 ? "lg:border-l" : ""}`}
            >
              {/* The label comes first for screen readers; flex-col-reverse puts
                  the number on top visually. */}
              <dt className="mt-3 text-[0.72rem] font-semibold tracking-[0.16em] text-[#777] uppercase">
                {stat.label}
              </dt>
              <dd className="text-primary font-serif text-[2.6rem] leading-none font-bold md:text-[3.2rem]">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </FadeIn>
  );
}
