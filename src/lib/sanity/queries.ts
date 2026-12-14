import { groq } from "next-sanity";
import type { PhotoCategory } from "@/lib/photography";
import { sanityClient } from "@/lib/sanity/client";
import {
  describeFetchFailure,
  MISSING_CONFIG_DETAIL,
  SanityUnavailableError,
} from "@/lib/sanity/errors";
import { aboutFallback, mapAboutPage } from "@/lib/sanity/map-about";
import { mapPhotoSessions } from "@/lib/sanity/map-session";
import { mapVideoProjects } from "@/lib/sanity/map-video";
import type { AboutPage, PhotoSession, VideoProject } from "@/lib/sanity/types";
import type { VideoCategory } from "@/lib/video";

export const photoSessionsQuery = groq`
  *[_type == "photoSession" && category == $category] | order(order asc, _createdAt desc) {
    _id,
    title,
    description,
    category,
    "coverUrl": cover.asset->url,
    "coverAlt": cover.alt,
    "coverLqip": cover.asset->metadata.lqip,
    "photos": photos[] {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    }
  }
`;

export async function getPhotoSessions(
  category: PhotoCategory,
): Promise<PhotoSession[]> {
  /* Throws rather than returning []: an empty list means "nothing published
     here", and a visitor should not be shown that when the truth is that the
     content could not be reached. The gallery already renders a distinct
     message for a failure. */
  if (!sanityClient) {
    throw new SanityUnavailableError(MISSING_CONFIG_DETAIL);
  }

  try {
    const docs: unknown = await sanityClient.fetch(photoSessionsQuery, {
      category,
    });
    return mapPhotoSessions(Array.isArray(docs) ? docs : []);
  } catch (error) {
    throw new SanityUnavailableError(describeFetchFailure(error), {
      cause: error,
    });
  }
}

export const aboutPageQuery = groq`
  *[_type == "aboutPage" && _id == "aboutPage"][0] {
    bannerTitle,
    bannerSubtitle,
    role,
    "heroImage": heroImage {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    },
    "headshot": headshot {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    },
    intro,
    pullQuote,
    stats[] { value, label },
    press[] { outlet, headline, date, url, summary, featured },
    "exhibit": exhibit {
      title,
      medium,
      venue,
      location,
      story,
      articleUrl,
      "image": image {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip
      }
    },
    skillGroups[] { title, tags },
    experience[] { role, organization, dates, bullets },
    milestones[] { date, title, organization, type, bullets },
    "fieldPhotos": fieldPhotos[] {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    },
    education { title, school, dates },
    honors,
    hobbies,
    closingHeadline,
    closingText
  }
`;

/* Read at build time, not in the browser: the About page is a static export, so
   fetching here keeps the markup, the <title>, and the meta description all
   filled in. A Sanity webhook re-runs the build when the document is published
   — see .github/workflows/pages.yml. */
export async function getAboutPage(): Promise<AboutPage> {
  if (!sanityClient) {
    return aboutFallback;
  }

  try {
    const doc: unknown = await sanityClient.fetch(aboutPageQuery);
    return mapAboutPage(doc);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`Failed to load the About page: ${message}`);
    return aboutFallback;
  }
}

export const videoProjectsQuery = groq`
  *[_type == "videoProject" && category == $category] {
    _id,
    _createdAt,
    orderRank,
    order,
    title,
    category,
    videoUrl,
    youtubeId,
    "thumbnail": thumbnail {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    },
    badges,
    description,
    "stills": stills[] {
      "url": asset->url,
      "alt": alt,
      "caption": caption,
      "lqip": asset->metadata.lqip
    }
  }
`;

export async function getVideoProjects(
  category: VideoCategory,
): Promise<VideoProject[]> {
  /* Throws for the same reason as getPhotoSessions above. */
  if (!sanityClient) {
    throw new SanityUnavailableError(MISSING_CONFIG_DETAIL);
  }

  try {
    const docs: unknown = await sanityClient.fetch(videoProjectsQuery, {
      category,
    });
    return mapVideoProjects(Array.isArray(docs) ? docs : []);
  } catch (error) {
    throw new SanityUnavailableError(describeFetchFailure(error), {
      cause: error,
    });
  }
}
