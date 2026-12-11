export interface NavLinkItem {
  href: string;
  label: string;
}

export interface SiteConfig {
  name: string;
  tagline: string;
  subtitle: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  location: string;
  /** The site's own booking page, which lists services and hands off to Square. */
  bookNowUrl: string;
  /** Square's hosted booking flow, where a time is actually picked. */
  squareBookingUrl: string;
  linkedinUrl: string;
  instagramUrl: string;
  discordName: string;
  discordUrl: string;
  resumeUrl: string;
  showReelYoutubeId: string;
}

export const site = {
  name: "Riley Musil",
  tagline: "Capturing the Moment.",
  subtitle: "Event Video & Photography Coverage | Post-Production & Editing",
  email: "rileymusil2006@gmail.com",
  phoneDisplay: "(832) 303-3162",
  phoneHref: "tel:+18323033162",
  location: "Houston, TX",
  bookNowUrl: "/book",
  squareBookingUrl:
    "https://square.site/book/LB80TTX915HJ9/riley-musil-freelance",
  linkedinUrl: "https://www.linkedin.com/in/riley-musil-402786332",
  instagramUrl: "https://instagram.com/rileymusil",
  discordName: "HTX │ Filmmakers Lounge",
  discordUrl: "https://discord.gg/Qa6n8Vwvp4",
  resumeUrl:
    "https://drive.google.com/file/d/1qyKpHzOBAEuwsj0gfhm9iafWd5cBGbZd/view?usp=sharing",
  showReelYoutubeId: "GYFBoC3VqJU",
} as const satisfies SiteConfig;

export const navLinks: NavLinkItem[] = [
  { href: "/video", label: "Video" },
  { href: "/photography", label: "Photography" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];
