import type { PhotoCategory } from "@/lib/photography";
import { getBasePath } from "@/lib/static-export";
import type { VideoCategory } from "@/lib/video";

/* Read literally so Next inlines it into browser code. */
const BASE_PATH = getBasePath({
  NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH,
});

export function videoProjectPath(
  category: VideoCategory,
  slug: string,
): string {
  return `/video/${category}/${slug}/`;
}

export function photoSessionPath(
  category: PhotoCategory,
  slug: string,
): string {
  return `/photography/${category}/${slug}/`;
}

/** A site path with the deploy's base path in front, for the address bar. */
export function withBasePath(path: string): string {
  return `${BASE_PATH}${path}`;
}

/* A project page that a build hasn't made yet (something published in the
   Studio since the last deploy) lands on the 404 page. This reads such a path
   and gives back the category page that can open the project instead. */
export function projectFallback(
  pathname: string,
): { categoryPath: string; slug: string } | null {
  const path = pathname.startsWith(BASE_PATH)
    ? pathname.slice(BASE_PATH.length)
    : pathname;
  const match =
    /^\/(video\/(?:narrative|commercial)|photography\/(?:portraits|event|creative))\/([a-z0-9-]+)\/?$/.exec(
      path,
    );
  return match ? { categoryPath: `/${match[1]}/`, slug: match[2]! } : null;
}
