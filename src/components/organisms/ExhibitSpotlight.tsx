import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutExhibit } from "@/lib/sanity/types";

interface ExhibitSpotlightProps {
  exhibit: AboutExhibit;
  id: string;
}

export function ExhibitSpotlight({ exhibit, id }: ExhibitSpotlightProps) {
  return (
    <FadeIn>
      <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
        <EditorialHeading id={`${id}-title`} title={exhibit.venue} />
        <div className="mb-10 max-w-[680px]">
          <p className="text-[1.02rem] leading-[1.8] text-[#4a4a4a]">
            {exhibit.story}
          </p>
          {exhibit.articleUrl ? (
            <a
              href={exhibit.articleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-primary text-primary hover:border-brass hover:text-brass mt-4 inline-flex items-center gap-1.5 border-b pb-0.5 text-[0.9rem] font-semibold"
            >
              Read the article{" "}
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        {exhibit.photos.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {exhibit.photos.map((photo) => (
              <div
                key={photo.url}
                className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[#e8ecef]"
              >
                <Image
                  src={photo.url}
                  alt={photo.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 540px"
                  {...(photo.lqip
                    ? { placeholder: "blur" as const, blurDataURL: photo.lqip }
                    : {})}
                />
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </FadeIn>
  );
}
