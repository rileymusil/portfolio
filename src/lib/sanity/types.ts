import type { PortableTextBlock } from "@portabletext/types";
import type { PhotoCategory } from "@/lib/photography";
import type { VideoCategory } from "@/lib/video";
import type { VideoEmbed } from "@/lib/video-embed";

export interface GalleryImage {
  alt: string;
  thumbUrl: string;
  coverUrl: string;
  fullUrl: string;
  lqip?: string;
}

export interface PhotoSession {
  id: string;
  /** URL segment for the session's own page; unique within its category. */
  slug: string;
  title: string;
  description: string;
  category: PhotoCategory;
  cover: GalleryImage;
  photos: GalleryImage[];
  /** Who the work was for. Empty when unknown. */
  client: string;
}

export interface SanityPhotoDoc {
  _id: string;
  title: string;
  description?: string;
  category: PhotoCategory;
  coverUrl: string | null;
  coverAlt?: string | null;
  coverLqip?: string | null;
  photos: Array<{
    url: string | null;
    alt?: string | null;
    lqip?: string | null;
  }>;
}

export interface AboutImage {
  url: string;
  alt: string;
  lqip?: string;
}

export interface AboutLink {
  label: string;
  href: string;
}

export interface AboutExperienceItem {
  dates: string;
  role: string;
  organization: string;
  bullets: string[];
  /** Pages on this site that show work from this role. */
  links: AboutLink[];
  /** Still shown on the About page, but left off the resume PDF. */
  hideOnResume?: boolean;
}

export interface AboutChapter {
  title: string;
  organization: string;
  years: string;
  text: string;
  /** Null shows a plain placeholder tile. */
  image: AboutImage | null;
  link: AboutLink | null;
}

export interface AboutRightNow {
  text: string;
  roles: string[];
  image: AboutImage | null;
  links: AboutLink[];
}

export interface AboutClient {
  name: string;
  /** Null shows the name as text instead. */
  logo: AboutImage | null;
}

export interface AboutPressItem {
  outlet: string;
  headline: string;
  /** ISO date (YYYY-MM-DD) or empty. */
  date: string;
  url: string;
  summary: string;
  /** Used on the homepage carousel. */
  image: AboutImage | null;
  /** Marked in Sanity to lead the homepage carousel. */
  featured: boolean;
}

export interface AboutExhibit {
  photos: AboutImage[];
  venue: string;
  location: string;
  story: string;
  articleUrl: string;
}

export interface AboutPage {
  bannerTitle: string;
  bannerSubtitle: string;
  role: string;
  /** Optional wide photo; without one the hero uses the headshot as a portrait. */
  heroImage: AboutImage | null;
  headshot: AboutImage;
  intro: PortableTextBlock[];
  pullQuote: string;
  clients: AboutClient[];
  /** Newest first. */
  press: AboutPressItem[];
  exhibit: AboutExhibit;
  chapters: AboutChapter[];
  rightNow: AboutRightNow;
  experience: AboutExperienceItem[];
  fieldPhotos: AboutImage[];
  /** Photo on the Gear collection tile; null uses the first gear photo. */
  gearCover: AboutImage | null;
  education: { title: string; school: string; dates: string };
  honors: string[];
  hobbies: string[];
  closingHeadline: string;
  closingText: string;
}

export interface HomeSlide {
  tag: string;
  headline: string;
  text: string;
  buttonLabel: string;
  buttonHref: string;
  image: AboutImage | null;
  /** CSS object-position for the image, from its Sanity hotspot. */
  focus: string;
}

export interface VideoStill {
  alt: string;
  caption: string;
  thumbUrl: string;
  fullUrl: string;
  lqip?: string;
}

export interface VideoProject {
  id: string;
  /** URL segment for the project's own page; unique within its category. */
  slug: string;
  number: string;
  title: string;
  category: VideoCategory;
  embed: VideoEmbed;
  /** Uploaded cover if there is one, else whatever the platform exposes. */
  thumbnailUrl: string | null;
  thumbnailLqip?: string;
  badges: string[];
  description: PortableTextBlock[];
  stills: VideoStill[];
  /** Who the work was for, e.g. Wellspring Birth Center. Empty when unknown. */
  client: string;
}

export interface SanityVideoDoc {
  _id: string;
  title: string;
  category: VideoCategory;
  videoUrl?: string | null;
  /** Pre-dates multi-platform support; read as a bare YouTube ID. */
  youtubeId?: string | null;
  thumbnail?: {
    url: string | null;
    alt?: string | null;
    lqip?: string | null;
  } | null;
  badges?: string[] | null;
  description?: PortableTextBlock[] | null;
  stills: Array<{
    url: string | null;
    alt?: string | null;
    caption?: string | null;
    lqip?: string | null;
  }>;
}

export interface GearPhoto {
  /** Grid tile size. */
  thumbUrl: string;
  /** Lightbox size. */
  fullUrl: string;
  alt: string;
  lqip?: string;
}

export interface GearItem {
  id: string;
  name: string;
  category: string;
  /** Null shows a category icon instead. */
  photo: GearPhoto | null;
  specs: string;
  story: PortableTextBlock[];
  usedOn: AboutLink[];
  /** True for the sample items shown until real gear is added in Sanity. */
  placeholder: boolean;
}
