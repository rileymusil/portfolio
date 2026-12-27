import { defineArrayMember, defineField, defineType } from "sanity";
import { CompressedImageInput } from "@/sanity/components/CompressedImageInput";
import { richTextMembers } from "@/sanity/schemaTypes/richText";

/* Singleton: exactly one of these exists, at the fixed ID below. The Studio
   structure in sanity.config.ts opens it directly rather than showing a list,
   and ABOUT_PAGE_ID is what the site queries for. */
export const ABOUT_PAGE_ID = "aboutPage";

export const aboutPageType = defineType({
  name: "aboutPage",
  title: "About Page",
  type: "document",
  groups: [
    { name: "hero", title: "Hero", default: true },
    { name: "intro", title: "Intro" },
    { name: "press", title: "Press & Exhibit" },
    { name: "chapters", title: "Chapters" },
    { name: "rightNow", title: "Right Now" },
    { name: "roles", title: "All roles" },
    { name: "timeline", title: "Clients & Education" },
    { name: "photos", title: "Photos" },
    { name: "closing", title: "Closing" },
  ],
  fields: [
    defineField({
      name: "bannerTitle",
      title: "Banner heading",
      type: "string",
      group: "hero",
      description: "Not currently shown on the page.",
      initialValue: "About Me",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "bannerSubtitle",
      title: "Banner subheading",
      type: "string",
      group: "hero",
      description:
        "Also used as the page's search-engine description, so keep it under about 160 characters.",
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: "role",
      title: "Role badge",
      type: "string",
      group: "hero",
      description:
        "The line under your name, e.g. Event photographer and videographer.",
    }),
    defineField({
      name: "heroImage",
      title: "Hero photo",
      type: "image",
      group: "hero",
      description:
        "Optional wide photo (landscape, at least 2000px across) shown full width behind your name. Leave empty to use your headshot as a portrait beside it.",
      options: { hotspot: true },
      components: { input: CompressedImageInput },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "headshot",
      title: "Headshot",
      type: "image",
      group: "intro",
      options: { hotspot: true },
      components: { input: CompressedImageInput },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "intro",
      title: "Intro paragraphs",
      type: "array",
      group: "intro",
      description:
        "Select any text and use the link button in the toolbar to turn it into a link.",
      of: richTextMembers,
    }),
    defineField({
      name: "pullQuote",
      title: "Pull quote",
      type: "text",
      rows: 3,
      group: "intro",
      description:
        "One sentence in your own words, shown large beside the intro.",
    }),
    defineField({
      name: "hobbies",
      title: "Off the clock",
      type: "array",
      group: "intro",
      hidden: true,
      description: "No longer shown on the site.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "press",
      title: "Press & recognition",
      type: "array",
      group: "press",
      description:
        "Articles and features, listed newest first near the top of the About page. The one marked Feature on the homepage (or else the newest) is also the first homepage slide.",
      of: [
        defineArrayMember({
          type: "object",
          name: "pressItem",
          fields: [
            defineField({
              name: "outlet",
              title: "Outlet",
              type: "string",
              description: "e.g. Community Impact",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "headline",
              title: "Headline",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({ name: "date", title: "Date", type: "date" }),
            defineField({
              name: "featured",
              title: "Feature on the homepage",
              type: "boolean",
              description:
                "Use this article for the homepage In the News slide. If none is marked, the newest one is used.",
              initialValue: false,
            }),
            defineField({
              name: "url",
              title: "Link",
              type: "url",
            }),
            defineField({
              name: "summary",
              title: "One-line summary",
              type: "string",
              description: "Shown on the homepage slide.",
            }),
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              description:
                "Shown on the homepage slide, e.g. a screenshot of the article.",
              options: { hotspot: true },
              components: { input: CompressedImageInput },
              fields: [
                defineField({ name: "alt", title: "Alt text", type: "string" }),
              ],
            }),
          ],
          preview: {
            select: { title: "headline", subtitle: "outlet", media: "image" },
          },
        }),
      ],
    }),
    defineField({
      name: "exhibit",
      title: "Exhibit spotlight",
      type: "object",
      group: "press",
      description:
        "Your work on permanent display. Leave the photos empty to use the two install photos that ship with the site.",
      fields: [
        defineField({
          name: "photos",
          title: "Photos",
          type: "array",
          description:
            "Shown side by side. Large photos are resized on upload.",
          of: [
            defineArrayMember({
              type: "image",
              options: { hotspot: true },
              components: { input: CompressedImageInput },
              fields: [
                defineField({ name: "alt", title: "Alt text", type: "string" }),
              ],
            }),
          ],
        }),
        defineField({ name: "venue", title: "Venue", type: "string" }),
        defineField({ name: "location", title: "Location", type: "string" }),
        defineField({
          name: "story",
          title: "Text",
          type: "text",
          rows: 4,
          description: "A sentence or two shown beside the photos.",
        }),
        defineField({ name: "articleUrl", title: "Article link", type: "url" }),
      ],
    }),
    defineField({
      name: "clients",
      title: "Clients",
      type: "array",
      group: "timeline",
      description:
        "Who you've worked with, shown as a row of logos near the top of the About page, in this order. Leave empty to use the built-in list.",
      of: [
        defineArrayMember({
          type: "object",
          name: "client",
          fields: [
            defineField({
              name: "name",
              title: "Name",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "logo",
              title: "Logo",
              type: "image",
              description:
                "A PNG with a transparent or white background works best. Without a logo, the name shows as text.",
              /* The plain input on purpose: the compressing one turns large
                 PNGs into JPEGs, which would lose a logo's transparency. */
              fields: [
                defineField({ name: "alt", title: "Alt text", type: "string" }),
              ],
            }),
          ],
          preview: { select: { title: "name", media: "logo" } },
        }),
      ],
    }),
    defineField({
      name: "chapters",
      title: "Journey chapters",
      type: "array",
      group: "chapters",
      description:
        "Chapter cards in the order shown, oldest first. Drag to reorder.",
      of: [
        defineArrayMember({
          type: "object",
          name: "chapter",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "organization",
              title: "Organization",
              type: "string",
              description: "Shown under the title when it's different.",
            }),
            defineField({
              name: "startDate",
              title: "Start date",
              type: "date",
              options: { dateFormat: "MMMM YYYY" },
            }),
            defineField({
              name: "endDate",
              title: "End date",
              type: "date",
              options: { dateFormat: "MMMM YYYY" },
              description:
                "Leave empty if it's still going. With only an end date, the card shows that month, e.g. May 2026.",
            }),
            defineField({
              name: "text",
              title: "Story",
              type: "text",
              rows: 3,
              description: "One or two sentences on what this chapter meant.",
            }),
            defineField({
              name: "image",
              title: "Photo",
              type: "image",
              options: { hotspot: true },
              components: { input: CompressedImageInput },
              fields: [
                defineField({ name: "alt", title: "Alt text", type: "string" }),
              ],
            }),
            defineField({
              name: "link",
              title: "Link (optional)",
              type: "object",
              fields: [
                defineField({ name: "label", title: "Label", type: "string" }),
                defineField({
                  name: "href",
                  title: "Link",
                  type: "string",
                  description:
                    "A page on this site (/video/commercial/) or a full URL.",
                }),
              ],
            }),
          ],
          preview: {
            select: {
              title: "title",
              subtitle: "organization",
              media: "image",
            },
          },
        }),
      ],
    }),
    defineField({
      name: "rightNow",
      title: "Right now",
      type: "object",
      group: "rightNow",
      description:
        "What you're working on this month. Update it whenever it changes.",
      fields: [
        defineField({ name: "text", title: "Text", type: "text", rows: 3 }),
        defineField({
          name: "roles",
          title: "Current roles",
          type: "array",
          of: [defineArrayMember({ type: "string" })],
        }),
        defineField({
          name: "image",
          title: "Photo (optional)",
          type: "image",
          options: { hotspot: true },
          components: { input: CompressedImageInput },
          fields: [
            defineField({ name: "alt", title: "Alt text", type: "string" }),
          ],
        }),
        defineField({
          name: "links",
          title: "Links (optional)",
          type: "array",
          of: [
            defineArrayMember({
              type: "object",
              name: "rightNowLink",
              fields: [
                defineField({ name: "label", title: "Label", type: "string" }),
                defineField({ name: "href", title: "Link", type: "string" }),
              ],
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "experience",
      title: "Experience",
      type: "array",
      group: "roles",
      description:
        "Every media role, shown in the collapsed All roles list in the order below. Links point to related work on the site; leave empty to use the built-in ones.",
      of: [
        defineArrayMember({
          type: "object",
          name: "experienceItem",
          fields: [
            defineField({
              name: "role",
              title: "Role",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "organization",
              title: "Organization",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "dates",
              title: "Dates",
              type: "string",
              description: "Free text, e.g. Sept 2023 – Present.",
            }),
            defineField({
              name: "bullets",
              title: "Bullet points",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
            }),
            defineField({
              name: "links",
              title: "Related work",
              type: "array",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "roleLink",
                  fields: [
                    defineField({
                      name: "label",
                      title: "Label",
                      type: "string",
                    }),
                    defineField({
                      name: "href",
                      title: "Link",
                      type: "string",
                      description:
                        "A page on this site, e.g. /video/commercial/",
                    }),
                  ],
                }),
              ],
            }),
            defineField({
              name: "hideOnResume",
              title: "Hide on resume",
              type: "boolean",
              description:
                "Keeps this role on the About page but leaves it off the downloadable resume.",
              initialValue: false,
            }),
          ],
          preview: {
            select: { title: "role", subtitle: "organization" },
          },
        }),
      ],
    }),
    defineField({
      name: "gearCover",
      title: "Gear collection cover",
      type: "image",
      group: "photos",
      description:
        "The photo on the Gear collection tile. Leave empty to use the first gear item's photo.",
      options: { hotspot: true },
      components: { input: CompressedImageInput },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "fieldPhotos",
      title: "In the field photos",
      type: "array",
      group: "photos",
      description:
        "Only the first photo is shown, beside the About text. Large photos are resized on upload.",
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          components: { input: CompressedImageInput },
          fields: [
            defineField({ name: "alt", title: "Alt text", type: "string" }),
          ],
        }),
      ],
    }),
    defineField({
      name: "education",
      title: "Education",
      type: "object",
      group: "timeline",
      fields: [
        defineField({
          name: "title",
          title: "Qualification",
          type: "string",
        }),
        defineField({
          name: "school",
          title: "School",
          type: "string",
        }),
        defineField({
          name: "dates",
          title: "Dates",
          type: "string",
          description: "Free text, e.g. May 2026.",
        }),
      ],
    }),
    defineField({
      name: "honors",
      title: "Honors & activities",
      type: "array",
      group: "intro",
      description: "Listed on your downloadable resume.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "closingHeadline",
      title: "Closing headline",
      type: "string",
      group: "closing",
      initialValue: "Let's work together",
    }),
    defineField({
      name: "closingText",
      title: "Closing sentence",
      type: "text",
      rows: 2,
      group: "closing",
    }),
  ],
  preview: {
    select: {
      title: "bannerTitle",
      subtitle: "bannerSubtitle",
      media: "headshot",
    },
  },
});
