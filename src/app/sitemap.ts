import type { MetadataRoute } from "next";
import { PHOTO_CATEGORIES } from "@/lib/photography";
import { photoSessionPath, videoProjectPath } from "@/lib/project-links";
import { getSiteRoutes } from "@/lib/routes";
import { getPhotoSessions, getVideoProjects } from "@/lib/sanity/queries";
import { absoluteUrl } from "@/lib/site-url";
import { VIDEO_CATEGORIES } from "@/lib/video";

export const dynamic = "force-static";

/* Every page, plus one per video project and photo session so each can be
   found in search on its own. */
async function projectPaths(): Promise<string[]> {
  const [videos, sessions] = await Promise.all([
    Promise.all(
      VIDEO_CATEGORIES.map((category) =>
        getVideoProjects(category).catch(() => []),
      ),
    ),
    Promise.all(
      PHOTO_CATEGORIES.map((category) =>
        getPhotoSessions(category).catch(() => []),
      ),
    ),
  ]);
  return [
    ...videos
      .flat()
      .map((project) => videoProjectPath(project.category, project.slug)),
    ...sessions
      .flat()
      .map((session) => photoSessionPath(session.category, session.slug)),
  ];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const pages = getSiteRoutes().map((route) => ({
    url: absoluteUrl(route.path),
    lastModified,
    changeFrequency: "monthly" as const,
    priority: route.priority,
  }));
  const projects = (await projectPaths()).map((path) => ({
    url: absoluteUrl(path),
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));
  return [...pages, ...projects];
}
