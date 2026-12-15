import type { PhotoCategory } from "@/lib/photography";
import { getPhotoSessions, getVideoProjects } from "@/lib/sanity/queries";
import type { PhotoSession, VideoProject } from "@/lib/sanity/types";
import type { VideoCategory } from "@/lib/video";

/* A static export needs at least one page per dynamic route, so when Sanity has
   nothing (or can't be reached) the build makes one placeholder that renders
   the 404 page. */
export const EMPTY_SLUG = "none";

export async function videoSlugs(
  category: VideoCategory,
): Promise<Array<{ slug: string }>> {
  const projects = await getVideoProjects(category).catch(() => []);
  return projects.length
    ? projects.map((project) => ({ slug: project.slug }))
    : [{ slug: EMPTY_SLUG }];
}

export async function findVideoProject(
  category: VideoCategory,
  slug: string,
): Promise<VideoProject | null> {
  const projects = await getVideoProjects(category).catch(() => []);
  return projects.find((project) => project.slug === slug) ?? null;
}

export async function photoSessionParams(
  categories: readonly PhotoCategory[],
): Promise<Array<{ category: string; slug: string }>> {
  const lists = await Promise.all(
    categories.map(async (category) => {
      const sessions = await getPhotoSessions(category).catch(() => []);
      return sessions.length
        ? sessions.map((session) => ({ category, slug: session.slug }))
        : [{ category, slug: EMPTY_SLUG }];
    }),
  );
  return lists.flat();
}

export async function findPhotoSession(
  category: PhotoCategory,
  slug: string,
): Promise<PhotoSession | null> {
  const sessions = await getPhotoSessions(category).catch(() => []);
  return sessions.find((session) => session.slug === slug) ?? null;
}
