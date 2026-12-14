export interface SkillGroup {
  title: string;
  tags: string[];
}

export interface PressItem {
  outlet: string;
  headline: string;
  date: string;
  url: string;
  summary: string;
  featured: boolean;
}

export interface TimelineItem {
  dates: string;
  title: string;
  organization: string;
  type: "work" | "education" | "exhibit" | "honor";
  bullets: string[];
}

export interface ExperienceItem {
  dates: string;
  role: string;
  organization: string;
  bullets: string[];
}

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
    dates: "",
  },
  fieldPhotos: [
    { src: "/AboutPage1.jpg", alt: "Riley Musil in the field" },
    { src: "/AboutPage2.jpg", alt: "Riley Musil with camera" },
    { src: "/AboutPage3.jpg", alt: "Riley Musil shooting" },
  ],
  honors: [
    "President's Honors List",
    "Design-a-Thon 2024/2025 Participant",
    "Volunteer, North Central Church Kid's Dept. (Aug 2022 - Nov 2024)",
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

/* Facts from the Community Impact article (Dec 9, 2026). The photo itself and
   Riley's story about it are added in Sanity; until then the spotlight shows a
   framed placeholder with this text. */
export const pressFallback: PressItem[] = [
  {
    outlet: "Community Impact",
    headline: "Local photography to debut in Caney Pines Convention Center",
    date: "2026-12-09",
    url: caneyPinesArticleUrl,
    summary:
      "Selected as one of 14 local photographers whose work hangs permanently in the new Caney Pines Convention Center.",
    featured: true,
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
    "Three of my black-and-white landscape photographs are on permanent display at the Caney Pines Convention Center in New Caney, which opened December 12, 2026. They were among 52 photos chosen from 118 submissions by local photographers.",
  articleUrl: caneyPinesArticleUrl,
};

/* Milestones (awards, exhibits) are added in Sanity. The Caney Pines exhibit
   already has its own spotlight, so it is not repeated on the timeline. */
export const milestonesFallback: TimelineItem[] = [];

export const skillGroups: SkillGroup[] = [
  {
    title: "Software",
    tags: [
      "Premiere Pro",
      "After Effects",
      "Photoshop",
      "Lightroom",
      "Illustrator",
      "Audition",
      "OBS",
      "Excel",
    ],
  },
  {
    title: "Proficiencies",
    tags: [
      "Camera Operation",
      "Lighting Setup",
      "On-Set Audio Capture",
      "Post-Production",
    ],
  },
  {
    title: "Skills",
    tags: [
      "Eager to Learn",
      "Reliable",
      "Enthusiastic",
      "Strong Character",
      "Passionate",
    ],
  },
];

export const experience: ExperienceItem[] = [
  {
    dates: "Sept 2023 - Present",
    role: "Communications Team",
    organization: "STX Network Royal Rangers",
    bullets: [
      "Photograph and video events",
      "Plan outreach and social media posts",
    ],
  },
  {
    dates: "Mar 2021 - Jul 2024",
    role: "Media Intern",
    organization: "North Central Church",
    bullets: [
      "Interned with Dr. William A. Horton, 4 hours weekly",
      "Created and edited social media posts and Sunday morning announcement videos",
      "Photographed and filmed church events",
    ],
  },
];
