import type {
  AboutChapter,
  AboutClient,
  AboutExperienceItem,
  AboutLink,
  AboutPressItem,
  AboutRightNow,
} from "@/lib/sanity/types";

export const aboutCopy = {
  bannerTitle: "About Me",
  bannerSubtitle: "Event photographer and videographer",
  role: "Event photographer and videographer",
  intro: [
    "I'm Riley, a photographer and videographer based in Houston. I graduated from Lone Star College Kingwood with my associate's in Visual Communication and Film and Video.",
    "Most of my work is live events, and I handle both the shooting and the editing.",
  ],
  education: {
    title: "Associate's Degree, Visual Communication & Film and Video",
    school: "Lone Star College Kingwood",
    dates: "May 2026",
  },
  fieldPhotos: [
    { src: "/AboutPage1.jpg", alt: "Riley Musil in the field" },
    { src: "/AboutPage2.jpg", alt: "Riley Musil with camera" },
    { src: "/AboutPage3.jpg", alt: "Riley Musil shooting" },
  ],
  honors: [
    "President's Honors List",
    "Design-a-Thon 2024/2025 Participant",
    "Volunteer, North Central Church Kids' Dept. (Aug 2022 - Nov 2024)",
  ],
  hobbies: [
    "Photography & videography outside of work",
    "Exploring new techniques in post-production",
  ],
  /* Left empty until Riley writes one; the intro shows a fact file instead. */
  pullQuote: "",
  closingHeadline: "Let's work together",
  closingText:
    "Have an event or a project coming up? Send me the details and I'll get back to you.",
};

export const caneyPinesArticleUrl =
  "https://communityimpact.com/new-caney-porter/development/local-photography-to-debut-in-caney-pines-convention-center/";

/* Used until press entries are added in Sanity. The newest entry also becomes
   the first slide of the homepage carousel. */
export const pressFallback: AboutPressItem[] = [
  {
    outlet: "Community Impact",
    headline: "Local photography to debut in Caney Pines Convention Center",
    date: "2026-12-09",
    url: caneyPinesArticleUrl,
    summary:
      "I'm one of 14 local photographers with work on permanent display at the new Caney Pines Convention Center.",
    image: null,
    featured: false,
  },
];

/* Riley's photos of the installed work. They live in /public so the page shows
   them even before they are uploaded to Sanity. */
export const exhibitPhotosFallback = [
  {
    url: "/exhibit/caney-pines-lake-triptych.jpg",
    alt: "Riley Musil beside his three-panel black-and-white lake photograph at Caney Pines Convention Center",
  },
  {
    url: "/exhibit/caney-pines-river-landscapes.jpg",
    alt: "Riley Musil between his two large black-and-white river landscapes at Caney Pines Convention Center",
  },
];

export const exhibitFallback = {
  venue: "Caney Pines Convention Center",
  location: "New Caney, TX",
  story:
    "Three of my black-and-white landscape photographs are on permanent display at the Caney Pines Convention Center in New Caney, which opened December 12th, 2026. They were among 52 photos chosen from 118 submissions by local photographers.",
  articleUrl: caneyPinesArticleUrl,
};

/* Where work from each role appears on the site, matched on the organization
   name. A role in Sanity can override these with its own links. */
const ROLE_LINKS: Array<{ match: RegExp; links: AboutLink[] }> = [
  {
    match: /kosmin|kingwood\.com/i,
    links: [
      { label: "Kingwood Report videos", href: "/video/commercial/" },
      { label: "Event photos", href: "/photography/event/" },
    ],
  },
  {
    match: /wellspring/i,
    links: [
      { label: "Testimonial videos", href: "/video/commercial/" },
      { label: "Portrait session", href: "/photography/portraits/" },
    ],
  },
  {
    match: /royal rangers/i,
    links: [{ label: "PowWow videos", href: "/video/narrative/" }],
  },
  {
    match: /north central church/i,
    links: [{ label: "Church videos", href: "/video/commercial/" }],
  },
];

export function roleLinksFor(organization: string): AboutLink[] {
  return (
    ROLE_LINKS.find((entry) => entry.match.test(organization))?.links ?? []
  );
}

function role(item: Omit<AboutExperienceItem, "links">): AboutExperienceItem {
  return { ...item, links: roleLinksFor(item.organization) };
}

export const experience: AboutExperienceItem[] = [
  role({
    dates: "July 2026 - Present",
    role: "Marketing Strategist",
    organization: "PolyTrackers",
    bullets: [
      "I manage a variety of AI systems and workflows to provide marketing services for PolyTrackers.",
    ],
  }),
  role({
    dates: "June 2026 - Present",
    role: "Multi-Media Content and Community Strategist",
    organization: "The Kosmin Media Group",
    bullets: [
      "I plan and curate posts and articles for our social platforms.",
      "I drive to location to capture photos and footage of local news and events.",
      "I track and analyze statistics and metrics to monitor how our platforms are performing.",
    ],
  }),
  role({
    dates: "May 2026 - Present",
    role: "Social Media Coordinator",
    organization: "Wellspring Birth Center",
    bullets: [
      "I shoot and edit videos as well as curate graphics for our social platforms.",
      "I strategize with other leaders to create our posting schedule.",
      "I utilize a style guide when curating posts to retain a cohesive visual style between projects.",
    ],
  }),
  role({
    dates: "Sept 2023 - Present",
    role: "Communications Team",
    organization: "STX Network Royal Rangers",
    bullets: [
      "Photograph and video events",
      "Plan outreach and social media posts",
    ],
  }),
  role({
    dates: "Mar 2021 - Jul 2024",
    role: "Media Intern",
    organization: "North Central Church",
    bullets: [
      "Interned with Dr. William A. Horton, 4 hours weekly",
      "Created and edited social media posts and Sunday morning announcement videos",
      "Photographed and filmed church events",
    ],
  }),
];

/* Shown until chapters are added in Sanity (About Page > Chapters). Photos are
   Riley's starting picks; the church one is a stand-in until he finds a photo
   from that period. */
export const chaptersFallback: AboutChapter[] = [
  {
    title: "Media internship",
    organization: "North Central Church",
    years: "2021 to 2024",
    text: "My media internship at North Central Church is where it started. Filming and editing for the church is what got me into creating, especially video.",
    image: {
      url: "/AboutPage1.jpg",
      alt: "Stand-in photo: Riley Musil holding a camera outdoors. A photo from the North Central Church years will replace it.",
    },
    link: null,
  },
  {
    title: "Associate's degree",
    organization: "Lone Star College Kingwood",
    years: "May 2026",
    text: "I graduated in May 2026 with my associate's in Visual Communication and Film and Video. It was a big journey and I learned a lot.",
    image: {
      url: "/EVENT.jpg",
      alt: "Students working at computers during a Lone Star College event",
    },
    link: null,
  },
  {
    title: "Photographer and media",
    organization: "The Kosmin Media Group (Kingwood.com)",
    years: "2026 to present",
    text: "I shoot photos and video for The Kosmin Media Group (Kingwood.com), so doing what I love is now my main job.",
    image: {
      url: "/AboutPage2.jpg",
      alt: "Riley Musil shooting with a camera",
    },
    link: null,
  },
  {
    title: "Freelance",
    organization: "Association of Texas Midwives contract",
    years: "2026 to present",
    text: "My contract with the Association of Texas Midwives was a big turning point, it was one of my first high-paying projects.",
    image: {
      url: "https://img.youtube.com/vi/MwKyvmDNaXw/maxresdefault.jpg",
      alt: "Still from the Association of Texas Midwives training program video",
    },
    link: { label: "Watch the ATM videos", href: "/video/commercial/" },
  },
];

export const rightNowFallback: AboutRightNow = {
  text: "Along with The Kosmin Media Group, I'm also working as:",
  roles: [
    "Marketing Strategist at PolyTrackers",
    "Social Media Coordinator at Wellspring Birth Center",
    "On the communications team for STX Network Royal Rangers",
  ],
  image: {
    url: "/exhibit/caney-pines-lake-triptych.jpg",
    alt: "Riley Musil beside his three panels at Caney Pines Convention Center",
  },
  links: [],
};

/* Who Riley has worked with, shown as a row of logos near the top of the About
   page. Used until a list is entered in Sanity (About Page > Clients &
   Education). The logo files are in public/clients. */
export const clientsFallback: AboutClient[] = [
  ["The Kosmin Media Group", "kosmin-media-group"],
  ["Wellspring Birth Center", "wellspring-birth-center"],
  ["Association of Texas Midwives", "association-of-texas-midwives"],
  ["East Montgomery County Improvement District", "emcid"],
  ["PolyTrackers", "polytrackers"],
  ["STX Network Royal Rangers", "royal-rangers"],
  ["Lone Star College Kingwood", "lone-star-college"],
  ["North Central Church", "north-central-church"],
].map(([name, file]) => ({
  name: name!,
  logo: { url: `/clients/${file}.png`, alt: `${name} logo` },
}));
