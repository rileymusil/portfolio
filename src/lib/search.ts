import type { PortableTextBlock } from "@portabletext/types";
import { getPhotoCategoryMeta } from "@/lib/photography";
import { photoSessionPath, videoProjectPath } from "@/lib/project-links";
import type { PhotoSession, VideoProject } from "@/lib/sanity/types";
import { getVideoCategoryMeta } from "@/lib/video";

export interface SearchItem {
  id: string;
  kind: "video" | "photo";
  title: string;
  /** Category name, e.g. "Commercial Video". */
  section: string;
  client: string;
  tags: string[];
  href: string;
  imageUrl: string | null;
  imageAlt: string;
  /** Everything the query is matched against, lower-cased. */
  haystack: string;
}

function blocksText(blocks: PortableTextBlock[]): string {
  return blocks
    .flatMap((block) =>
      Array.isArray(block.children)
        ? block.children.map((child) =>
            typeof child.text === "string" ? child.text : "",
          )
        : [],
    )
    .join(" ");
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function buildSearchIndex(
  videos: VideoProject[],
  sessions: PhotoSession[],
): SearchItem[] {
  const videoItems = videos.map((project): SearchItem => {
    const section = getVideoCategoryMeta(project.category).title;
    return {
      id: project.id,
      kind: "video",
      title: project.title,
      section,
      client: project.client,
      tags: project.badges,
      href: videoProjectPath(project.category, project.slug),
      imageUrl: project.thumbnailUrl,
      imageAlt: project.title,
      haystack: normalize(
        [
          project.title,
          project.client,
          section,
          ...project.badges,
          blocksText(project.description),
        ].join(" "),
      ),
    };
  });
  const photoItems = sessions.map((session): SearchItem => {
    const section = getPhotoCategoryMeta(session.category).title;
    return {
      id: session.id,
      kind: "photo",
      title: session.title,
      section,
      client: session.client,
      tags: [],
      href: photoSessionPath(session.category, session.slug),
      imageUrl: session.cover.thumbUrl || null,
      imageAlt: session.cover.alt || session.title,
      haystack: normalize(
        [session.title, session.client, section, session.description].join(" "),
      ),
    };
  });
  return [...videoItems, ...photoItems];
}

/* Every word of the query has to appear somewhere in the item. Items whose
   title or client contains the words come first. */
export function searchWork(items: SearchItem[], query: string): SearchItem[] {
  const words = normalize(query).split(" ").filter(Boolean);
  if (words.length === 0) {
    return [];
  }
  const scored = items.flatMap((item, order) => {
    if (!words.every((word) => item.haystack.includes(word))) {
      return [];
    }
    const head = normalize(`${item.title} ${item.client}`);
    const score = words.filter((word) => head.includes(word)).length;
    return [{ item, score, order }];
  });
  return scored
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map(({ item }) => item);
}
