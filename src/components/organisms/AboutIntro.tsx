import Image from "next/image";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import { PortableDescription } from "@/components/molecules/PortableDescription";
import type { AboutImage, AboutPage } from "@/lib/sanity/types";
import { withBasePath } from "@/lib/project-links";
import { site } from "@/lib/site";

interface AboutIntroProps {
  intro: AboutPage["intro"];
  pullQuote: string;
  /** The first field photo, or the headshot when the hero uses a wide photo. */
  photo: AboutImage | null;
}

export function AboutIntro({ intro, pullQuote, photo }: AboutIntroProps) {
  return (
    <FadeIn>
      <section aria-labelledby="who-i-am">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr] md:gap-16">
          <div>
            <EditorialHeading id="who-i-am" title="About" />
            <PortableDescription
              value={intro}
              className="[&_a]:text-primary [&>p:first-child]:text-primary text-[1.05rem] [&_a]:underline [&_p]:mb-5 [&_p]:leading-[1.85] [&_p]:text-[#4a4a4a] [&>p:first-child]:font-serif [&>p:first-child]:text-[1.3rem] [&>p:first-child]:leading-[1.6]"
            />
            <p className="text-primary mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[0.9rem] font-semibold">
              <a href={`mailto:${site.email}`} className="hover:text-brass">
                {site.email}
              </a>
              <a href={site.phoneHref} className="hover:text-brass">
                {site.phoneDisplay}
              </a>
              <a
                href={withBasePath(site.resumeUrl)}
                download
                className="hover:text-brass"
              >
                Download resume
              </a>
            </p>
          </div>

          <div className="flex flex-col gap-10 md:pt-[5.75rem]">
            {photo ? (
              <div className="relative aspect-[5/4] w-full overflow-hidden rounded-[6px] bg-[#e8ecef]">
                <Image
                  src={photo.url}
                  alt={photo.alt || site.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 90vw, 400px"
                  {...(photo.lqip
                    ? { placeholder: "blur" as const, blurDataURL: photo.lqip }
                    : {})}
                />
              </div>
            ) : null}
            {pullQuote ? (
              <figure className="border-brass border-l-2 pl-6">
                <span
                  className="text-brass block font-serif text-[4rem] leading-[0.6]"
                  aria-hidden="true"
                >
                  &ldquo;
                </span>
                <blockquote className="text-primary mt-2 font-serif text-[1.45rem] leading-[1.45] italic md:text-[1.6rem]">
                  {pullQuote}
                </blockquote>
              </figure>
            ) : null}
          </div>
        </div>
      </section>
    </FadeIn>
  );
}
