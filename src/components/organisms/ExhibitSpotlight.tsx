import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutExhibit } from "@/lib/sanity/types";
import { site } from "@/lib/site";

interface ExhibitSpotlightProps {
  exhibit: AboutExhibit;
  id: string;
}

/* Until the exhibited photo is uploaded, the frame holds a matted panel naming
   the venue, so the section reads as a gallery wall rather than a missing image. */
function Placeholder({ exhibit }: { exhibit: AboutExhibit }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#151a1f] p-8 text-center">
      <div className="border border-white/15 px-8 py-12">
        <p className="text-[0.68rem] font-semibold tracking-[0.3em] text-white/50 uppercase">
          On permanent display
        </p>
        <p className="mt-4 font-serif text-[1.7rem] leading-tight text-white md:text-[2rem]">
          {exhibit.venue}
        </p>
        <p className="mt-3 text-[0.85rem] tracking-[0.12em] text-white/60 uppercase">
          {exhibit.location}
        </p>
      </div>
    </div>
  );
}

export function ExhibitSpotlight({ exhibit, id }: ExhibitSpotlightProps) {
  return (
    <FadeIn>
      <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
        <EditorialHeading
          id={`${id}-title`}
          eyebrow="Exhibit"
          title={
            <>
              On permanent display at{" "}
              <span className="italic">{exhibit.venue}</span>
            </>
          }
        />
        <div className="grid items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-14">
          {/* Off-white mat and thin dark frame, the way the print hangs. */}
          <div className="bg-[#f4f1ea] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.12)] sm:p-8">
            <div className="relative aspect-[4/3] overflow-hidden border-[6px] border-[#1d1d1d]">
              {exhibit.image ? (
                <Image
                  src={exhibit.image.url}
                  alt={exhibit.image.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 90vw, 640px"
                  {...(exhibit.image.lqip
                    ? {
                        placeholder: "blur" as const,
                        blurDataURL: exhibit.image.lqip,
                      }
                    : {})}
                />
              ) : (
                <Placeholder exhibit={exhibit} />
              )}
            </div>
          </div>

          {/* Styled like a museum wall label. */}
          <div className="border-primary border-t-2 pt-6">
            <p className="text-primary font-serif text-[1.5rem] leading-tight font-bold italic">
              {exhibit.title}
            </p>
            <p className="mt-1 text-[0.95rem] font-semibold text-[#333]">
              {site.name}
            </p>
            <p className="mt-1 text-[0.85rem] text-[#777]">{exhibit.medium}</p>
            <p className="text-brass mt-4 text-[0.72rem] font-semibold tracking-[0.18em] uppercase">
              Permanent collection
            </p>
            <p className="text-[0.9rem] text-[#555]">
              {exhibit.venue}, {exhibit.location}
            </p>
            <p className="mt-6 text-[0.98rem] leading-[1.8] text-[#4a4a4a]">
              {exhibit.story}
            </p>
            {exhibit.articleUrl ? (
              <a
                href={exhibit.articleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="border-primary text-primary hover:border-brass hover:text-brass mt-6 inline-flex items-center gap-1.5 border-b pb-0.5 text-[0.9rem] font-semibold"
              >
                Read the article{" "}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </div>
      </section>
    </FadeIn>
  );
}
