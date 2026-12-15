import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VideoProjectDetail } from "@/components/organisms/VideoProjectDetail";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { portableTextToPlain } from "@/lib/clients";
import { pageMetadata } from "@/lib/metadata";
import { videoProjectPath } from "@/lib/project-links";
import { findVideoProject, videoSlugs } from "@/lib/project-pages";

interface NarrativeProjectPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return videoSlugs("narrative");
}

export async function generateMetadata({
  params,
}: NarrativeProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await findVideoProject("narrative", slug);
  if (!project) {
    return { title: "Video" };
  }
  const summary = portableTextToPlain(project.description).slice(0, 160);
  return pageMetadata({
    title: project.title,
    description:
      summary ||
      (project.client
        ? `A video by Riley Musil for ${project.client}.`
        : "A video by Riley Musil."),
    path: videoProjectPath("narrative", project.slug),
    ...(project.thumbnailUrl ? { image: project.thumbnailUrl } : {}),
  });
}

export default async function NarrativeProjectPage({
  params,
}: NarrativeProjectPageProps) {
  const { slug } = await params;
  const project = await findVideoProject("narrative", slug);
  if (!project) {
    notFound();
  }
  return (
    <MarketingLayout>
      <VideoProjectDetail project={project} />
    </MarketingLayout>
  );
}
