import {
  Award,
  Briefcase,
  Camera,
  GraduationCap,
  type LucideIcon,
} from "lucide-react";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutTimelineItem, AboutTimelineType } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

interface AboutTimelineProps {
  items: AboutTimelineItem[];
}

const TYPES: Record<AboutTimelineType, { label: string; icon: LucideIcon }> = {
  work: { label: "Work", icon: Briefcase },
  education: { label: "Education", icon: GraduationCap },
  exhibit: { label: "Exhibit", icon: Camera },
  honor: { label: "Honor", icon: Award },
};

export function AboutTimeline({ items }: AboutTimelineProps) {
  if (!items.length) {
    return null;
  }

  return (
    <FadeIn>
      <section aria-labelledby="timeline">
        <EditorialHeading
          id="timeline"
          eyebrow="Timeline"
          title="The road so far"
        />
        <ol className="relative border-l border-[#d8dde2] md:ml-[180px]">
          {items.map((item) => {
            const { label, icon: Icon } = TYPES[item.type];
            const highlight = item.type === "exhibit";
            return (
              <li
                key={`${item.type}-${item.title}-${item.organization}`}
                className="relative pb-12 pl-10 last:pb-0"
              >
                <span
                  className={cn(
                    "absolute top-0 -left-[17px] flex size-[34px] items-center justify-center rounded-full border-4 border-white",
                    highlight
                      ? "bg-brass text-white"
                      : "bg-brand-mid text-white",
                  )}
                  aria-hidden="true"
                >
                  <Icon className="size-[15px]" />
                </span>
                {item.dates ? (
                  <p className="mb-1 text-[0.8rem] text-[#888] italic md:absolute md:top-1.5 md:-left-[200px] md:w-[160px] md:text-right">
                    {item.dates}
                  </p>
                ) : null}
                <p
                  className={cn(
                    "mb-1 text-[0.66rem] font-semibold tracking-[0.2em] uppercase",
                    highlight ? "text-brass" : "text-[#999]",
                  )}
                >
                  {label}
                </p>
                <h3 className="text-primary font-serif text-[1.25rem] leading-snug">
                  {item.title}
                </h3>
                {item.organization ? (
                  <p className="mt-0.5 text-[0.85rem] tracking-wide text-[#777]">
                    {item.organization}
                  </p>
                ) : null}
                {item.bullets.length ? (
                  <ul className="mt-3 list-disc space-y-1 pl-4">
                    {item.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="text-[0.92rem] leading-[1.7] text-[#555]"
                      >
                        {bullet}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>
    </FadeIn>
  );
}
