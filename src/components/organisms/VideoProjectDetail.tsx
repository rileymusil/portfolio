import Image from "next/image";
import Link from "next/link";
import { BookNowButton } from "@/components/atoms/BookNowButton";
import { CopyLinkButton } from "@/components/atoms/CopyLinkButton";
import { PortableDescription } from "@/components/molecules/PortableDescription";
import { VideoPlayerFrame } from "@/components/molecules/VideoPlayerFrame";
import { Badge } from "@/components/ui/badge";
import { videoProjectPath } from "@/lib/project-links";
import type { VideoProject } from "@/lib/sanity/types";
import { getVideoCategoryMeta } from "@/lib/video";

interface VideoProjectDetailProps {
  project: VideoProject;
}

/* A video project's own page: the same content as its pop-up, laid out as a
   page so it can be linked to and found in search. */
export function VideoProjectDetail({ project }: VideoProjectDetailProps) {
  const meta = getVideoCategoryMeta(project.category);

  return (
    <div className="bg-brand-navy px-4 py-10 md:px-10 md:py-16">
      <article className="mx-auto w-full max-w-4xl overflow-hidden rounded-xl bg-[#131f2e] text-[#e8ecf0] shadow-2xl">
        <VideoPlayerFrame
          embed={project.embed}
          title={project.title}
          autoplay={false}
        />
        <div className="p-6 md:p-8">
          <h1 className="font-serif text-2xl md:text-3xl">{project.title}</h1>
          {project.client ? (
            <p className="mt-1 text-sm text-[#8a9bb0]">For {project.client}</p>
          ) : null}
          {project.badges.length ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {project.badges.map((badge) => (
                <Badge
                  key={badge}
                  variant="outline"
                  className="border-white/12 bg-white/5 text-[#8a9bb0]"
                >
                  {badge}
                </Badge>
              ))}
            </div>
          ) : null}
          <div className="my-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={project.embed.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent text-xs tracking-wide underline underline-offset-4 hover:text-white"
            >
              Watch on {project.embed.label}
            </a>
            <CopyLinkButton
              path={videoProjectPath(project.category, project.slug)}
              className="text-accent hover:text-white"
            />
          </div>
          <PortableDescription
            value={project.description}
            className="[&_a]:text-accent space-y-3 text-sm leading-7 text-[#c5ced6] [&_a]:underline"
          />
          {project.stills.length ? (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {project.stills.map((still) => (
                <figure
                  key={still.fullUrl}
                  className="overflow-hidden rounded-lg"
                >
                  <Image
                    src={still.thumbUrl}
                    alt={still.alt}
                    width={800}
                    height={500}
                    className="h-auto w-full object-cover"
                  />
                  {still.caption ? (
                    <figcaption className="mt-2 text-xs tracking-wide text-[#8a9bb0] uppercase">
                      {still.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          ) : null}
        </div>
      </article>
      <div className="mx-auto mt-8 flex max-w-4xl flex-wrap items-center justify-center gap-4">
        <Link
          href={meta.href}
          className="rounded-full border-2 border-white px-7 py-3 font-semibold text-white transition hover:bg-white hover:text-[#131f2e]"
        >
          More {meta.shortLabel.toLowerCase()} video
        </Link>
        <BookNowButton />
      </div>
    </div>
  );
}
