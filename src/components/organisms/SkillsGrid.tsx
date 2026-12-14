import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutSkillGroup } from "@/lib/sanity/types";

interface SkillsGridProps {
  groups: AboutSkillGroup[];
}

export function SkillsGrid({ groups }: SkillsGridProps) {
  if (!groups.length) {
    return null;
  }

  return (
    <FadeIn>
      <section aria-labelledby="toolkit">
        <EditorialHeading
          id="toolkit"
          eyebrow="Toolkit"
          title="Skills & tools"
        />
        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.title} className="border-primary border-t pt-5">
              <h3 className="text-primary mb-4 text-[0.75rem] font-semibold tracking-[0.18em] uppercase">
                {group.title}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {group.tags.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-[#dce1e5] px-3 py-1 text-[0.82rem] text-[#555]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
