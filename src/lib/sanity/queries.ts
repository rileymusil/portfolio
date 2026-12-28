import { groq } from "next-sanity";
import type { PhotoCategory } from "@/lib/photography";
import { sanityClient } from "@/lib/sanity/client";
import {
  describeFetchFailure,
  MISSING_CONFIG_DETAIL,
  SanityUnavailableError,
} from "@/lib/sanity/errors";
import { aboutFallback, mapAboutPage } from "@/lib/sanity/map-about";
import { homeFallback, mapHomeSlides } from "@/lib/sanity/map-home";
import { mapPhotoSessions } from "@/lib/sanity/map-session";
import { gearFallback, mapGearItems } from "@/lib/sanity/map-gear";
import { mapVideoProjects } from "@/lib/sanity/map-video";
import type {
  AboutPage,
  GearItem,
  HomeSlide,
  PhotoSession,
  VideoProject,
} from "@/lib/sanity/types";
import type { VideoCategory } from "@/lib/video";

export const photoSessionsQuery = groq`
  *[_type == "photoSession" && category == $category] | order(order asc, _createdAt desc) {
    _id,
    title,
    description,
    client,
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
    clients[] {
      name,
      "logo": logo { "url": asset->url, "alt": alt, "lqip": asset->metadata.lqip }
    },
    press[] {
      outlet,
      headline,
      date,
      url,
      summary,
      featured,
      "image": image {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip
      }
    },
    "exhibit": exhibit {
      venue,
      location,
      story,
      articleUrl,
      "photos": photos[] {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip
      }
    },
    "chapters": chapters[] {
      title,
      organization,
      startDate,
      endDate,
      text,
      link { label, href },
      "image": image {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip
      }
    },
    "rightNow": rightNow {
      text,
      roles,
      links[] { label, href },
      "image": image {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip
      }
    },
    "gearCover": gearCover {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    },
    "firstGearPhoto": *[_type == "gearItem" && defined(photo.asset)] | order(order asc)[0].photo {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    },
    experience[] { role, organization, dates, bullets, links[] { label, href }, hideOnResume },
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

/* The homepage carousel: the newest press entry from the About page first,
   then the slides set on the Homepage document. */
export const homeSlidesQuery = groq`
  {
    "press": *[_type == "aboutPage" && _id == "aboutPage"][0].press[] {
      outlet,
      headline,
      date,
      url,
      summary,
      featured,
      "image": image {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip
      }
    },
    "slides": *[_type == "homePage" && _id == "homePage"][0].slides[] {
      tag,
      headline,
      text,
      buttonLabel,
      buttonHref,
      "image": image {
        "url": asset->url,
        "alt": alt,
        "lqip": asset->metadata.lqip,
        hotspot
      }
    }
  }
`;

export async function getHomeSlides(): Promise<HomeSlide[]> {
  if (!sanityClient) {
    return homeFallback;
  }

  try {
    const doc: unknown = await sanityClient.fetch(homeSlidesQuery);
    return mapHomeSlides(doc);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`Failed to load the homepage slides: ${message}`);
    return homeFallback;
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
    client,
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

export const gearItemsQuery = groq`
  *[_type == "gearItem"] | order(order asc, name asc) {
    _id,
    name,
    category,
    specs,
    story,
    usedOn[] { label, href },
    "photo": photo {
      "url": asset->url,
      "alt": alt,
      "lqip": asset->metadata.lqip
    }
  }
`;

export async function getGearItems(): Promise<GearItem[]> {
  if (!sanityClient) {
    return gearFallback;
  }

  try {
    const docs: unknown = await sanityClient.fetch(gearItemsQuery);
    return mapGearItems(docs);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`Failed to load gear: ${message}`);
    return gearFallback;
  }
}
