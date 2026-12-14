import type {
  AboutChapter,
  AboutExperienceItem,
  AboutLink,
  AboutPressItem,
  AboutRightNow,
} from "@/lib/sanity/types";

export const aboutCopy = {
  bannerTitle: "About Me",
  bannerSubtitle: "Live Event Coverage Specialist & Creative Storyteller",
  role: "Live Event Coverage Specialist",
  intro: [
    "I'm a creative professional based in Houston, TX and a graduate of Lone Star College Kingwood, where I earned my Associate's degree in Visual Communication with a focus on Film and Video.",
    "I specialize in live event coverage. Whether I'm behind a camera at a large event or in the editing suite bringing footage to life, I bring the same enthusiasm and reliability to every project.",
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
    "Planning an event, a shoot, or a video project? Tell me about it and I'll help you capture it.",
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
      "Selected as one of 14 local photographers whose work hangs permanently in the new Caney Pines Convention Center.",
    image: null,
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

/* Draft copy from Riley's notes; meant to be rewritten in his own words in
   Sanity. The church chapter has no photo yet and shows a placeholder tile. */
export const chaptersFallback: AboutChapter[] = [
  {
    title: "North Central Church",
    years: "2021 to 2024",
    text: "My media internship at North Central Church is where it started. Filming and editing for the church sparked my passion for creating, and for video most of all.",
    image: null,
  },
  {
    title: "Lone Star College Kingwood",
    years: "Graduated May 2026",
    text: "I earned my Associate's in Visual Communication, Film and Video. It was a big journey, and I learned a lot along the way.",
    image: {
      url: "https://cdn.sanity.io/images/b2rn9uez/production/6dd8505ff12103f6e11965c064f9ff5a9d78b963-3456x5184.jpg?w=900&auto=format&q=75&fit=max",
      alt: "Behind the scenes at the Lone Star College Kingwood Design-A-Thon",
    },
  },
  {
    title: "The Kosmin Media Group",
    years: "2026 to present",
    text: "I shoot photos and video for The Kosmin Media Group. Doing what I love is now my main job.",
    image: {
      url: "https://cdn.sanity.io/images/b2rn9uez/production/119229cfb6818d0e647a7583b9f7f49374e07885-1023x1537.png?w=900&auto=format&q=75&fit=max",
      alt: "The Kosmin Media Group production team",
    },
  },
  {
    title: "Freelance",
    years: "2026",
    text: "My contract with the Association of Texas Midwives was a turning point, and one of my first high-paying projects.",
    image: {
      url: "https://img.youtube.com/vi/MwKyvmDNaXw/maxresdefault.jpg",
      alt: "Still from the Association of Texas Midwives training program video",
    },
  },
];

export const rightNowFallback: AboutRightNow = {
  text: "Alongside my work at The Kosmin Media Group, I'm currently:",
  roles: [
    "Marketing Strategist at PolyTrackers",
    "Social Media Coordinator at Wellspring Birth Center",
    "On the communications team for STX Network Royal Rangers",
  ],
};
