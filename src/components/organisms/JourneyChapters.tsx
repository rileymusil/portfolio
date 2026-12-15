import Link from "next/link";
import type { ReactNode } from "react";
import { FallbackImage } from "@/components/atoms/FallbackImage";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import type {
  AboutChapter,
  AboutLink,
  AboutRightNow,
} from "@/lib/sanity/types";

interface JourneyChaptersProps {
  chapters: AboutChapter[];
  rightNow: AboutRightNow;
  /** Shown beside the Right now card on wider screens. */
  aside?: ReactNode;
}

function isSanity(url: string): boolean {
  return url.startsWith("https://cdn.sanity.io/");
}

function ChapterLink({ link }: { link: AboutLink }) {
  const className =
    "text-primary mt-3 inline-block text-[0.95rem] underline underline-offset-4";
  return /^https?:\/\//.test(link.href) ? (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {link.label}
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

export function JourneyChapters({
  chapters,
  rightNow,
  aside,
}: JourneyChaptersProps) {
  return (
    <FadeIn>
      <section aria-labelledby="journey">
        <EditorialHeading id="journey" title="Experience" />
        <ol className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-6">
          {chapters.map((chapter) => (
            <li key={`${chapter.title}-${chapter.years}`}>
              <div className="relative mb-5 aspect-[4/3] overflow-hidden rounded-[6px] bg-[#e8ecef]">
                {chapter.image ? (
                  <FallbackImage
                    src={chapter.image.url}
                    alt={chapter.image.alt}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 520px"
                    unoptimized={!isSanity(chapter.image.url)}
                    {...(chapter.image.lqip
                      ? {
                          placeholder: "blur" as const,
                          blurDataURL: chapter.image.lqip,
                        }
                      : {})}
                  />
                ) : (
                  /* No photo yet: a quiet tile rather than an empty box. */
                  <div
                    className="bg-brand-mid flex h-full items-center justify-center font-serif text-[1.4rem] text-white/70"
                    aria-hidden="true"
                  >
                    {chapter.years}
                  </div>
                )}
              </div>
              {chapter.years ? (
                <p className="text-[0.85rem] text-[#777]">{chapter.years}</p>
              ) : null}
              <h3 className="text-primary mt-1 font-serif text-[1.45rem] leading-snug lg:text-[1.25rem]">
                {chapter.title}
              </h3>
              {chapter.organization ? (
                <p className="mt-0.5 text-[0.95rem] text-[#555]">
                  {chapter.organization}
                </p>
              ) : null}
              {chapter.text ? (
                <p className="mt-2 text-[0.98rem] leading-[1.75] text-[#4a4a4a]">
                  {chapter.text}
                </p>
              ) : null}
              {chapter.link ? <ChapterLink link={chapter.link} /> : null}
            </li>
          ))}
        </ol>

        <div className="mt-14 flex gap-6">
          <div className="border-brass bg-muted grid flex-1 items-center gap-7 rounded-[6px] border-l-4 px-7 py-7 lg:grid-cols-[1fr_minmax(0,300px)] md:px-10">
            <div>
              <h3 className="text-primary font-serif text-[1.45rem]">
                Right now
              </h3>
              {rightNow.text ? (
                <p className="mt-2 text-[0.98rem] leading-[1.75] text-[#4a4a4a]">
                  {rightNow.text}
                </p>
              ) : null}
              {rightNow.roles.length ? (
                <ul className="mt-3 list-disc space-y-1 pl-5">
                  {rightNow.roles.map((item) => (
                    <li key={item} className="text-primary text-[0.98rem]">
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              {rightNow.links.length ? (
                <div className="flex flex-wrap gap-x-5">
                  {rightNow.links.map((link) => (
                    <ChapterLink
                      key={`${link.href}-${link.label}`}
                      link={link}
                    />
                  ))}
                </div>
              ) : null}
            </div>
            {rightNow.image ? (
              <div className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-[#e8ecef]">
                <FallbackImage
                  src={rightNow.image.url}
                  alt={rightNow.image.alt}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 320px"
                  unoptimized={!isSanity(rightNow.image.url)}
                />
              </div>
            ) : null}
          </div>
          {aside ? (
            <div className="hidden w-[230px] shrink-0 lg:block">{aside}</div>
          ) : null}
        </div>
      </section>
    </FadeIn>
  );
}
