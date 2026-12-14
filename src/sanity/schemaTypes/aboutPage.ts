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
    { name: "timeline", title: "Stats & Timeline" },
    { name: "skills", title: "Skills" },
    { name: "photos", title: "Photos" },
    { name: "closing", title: "Closing" },
  ],
  fields: [
    defineField({
      name: "bannerTitle",
      title: "Banner heading",
      type: "string",
      group: "hero",
      description: "The small label above your name at the top of the page.",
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
        "The line under your name, e.g. Live Event Coverage Specialist.",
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
      description:
        "Hobbies and interests, shown as a short list beside the intro.",
      of: [defineArrayMember({ type: "string" })],
    }),
    defineField({
      name: "press",
      title: "Press & recognition",
      type: "array",
      group: "press",
      description:
        "Articles and features. The one marked Featured appears in the strip at the top of the page.",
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
              name: "url",
              title: "Link",
              type: "url",
            }),
            defineField({
              name: "summary",
              title: "One-line summary",
              type: "string",
              description:
                "Shown under the headline and in the Featured strip.",
            }),
            defineField({
              name: "featured",
              title: "Featured",
              type: "boolean",
              initialValue: false,
            }),
          ],
          preview: {
            select: { title: "headline", subtitle: "outlet" },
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
        "The photo on permanent display. Until a photo is added, the page shows a framed placeholder.",
      fields: [
        defineField({
          name: "image",
          title: "Exhibited photo",
          type: "image",
          options: { hotspot: true },
          components: { input: CompressedImageInput },
          fields: [
            defineField({ name: "alt", title: "Alt text", type: "string" }),
          ],
        }),
        defineField({ name: "title", title: "Photo title", type: "string" }),
        defineField({
          name: "medium",
          title: "Medium line",
          type: "string",
          description: "e.g. Black-and-white photograph, 2026",
        }),
        defineField({ name: "venue", title: "Venue", type: "string" }),
        defineField({ name: "location", title: "Location", type: "string" }),
        defineField({
          name: "story",
          title: "The story",
          type: "text",
          rows: 4,
          description:
            "Two or three sentences about where and how you took it.",
        }),
        defineField({ name: "articleUrl", title: "Article link", type: "url" }),
      ],
    }),
    defineField({
      name: "stats",
      title: "Stats",
      type: "array",
      group: "timeline",
      description:
        "Three or four big numbers. Leave empty to show figures counted from your experience list.",
      validation: (rule) => rule.max(4),
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          fields: [
            defineField({
              name: "value",
              title: "Number",
              type: "string",
              description: "e.g. 120+",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              description: "e.g. Events covered",
              validation: (rule) => rule.required(),
            }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
    defineField({
      name: "skillGroups",
      title: "Skill groups",
      type: "array",
      group: "skills",
      of: [
        defineArrayMember({
          type: "object",
          name: "skillGroup",
          fields: [
            defineField({
              name: "title",
              title: "Group title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "tags",
              title: "Tags",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
              options: { layout: "tags" },
            }),
          ],
          preview: {
            select: { title: "title", tags: "tags" },
            prepare({ title, tags }) {
              const list = Array.isArray(tags) ? tags : [];
              return {
                title: title as string,
                subtitle: `${list.length} tag${list.length === 1 ? "" : "s"}`,
              };
            },
          },
        }),
      ],
    }),
    defineField({
      name: "experience",
      title: "Experience",
      type: "array",
      group: "timeline",
      description:
        "Jobs and roles. They appear on the timeline with your milestones and education, newest first.",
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
          ],
          preview: {
            select: { title: "role", subtitle: "organization" },
          },
        }),
      ],
    }),
    defineField({
      name: "milestones",
      title: "Milestones",
      type: "array",
      group: "timeline",
      description: "Exhibits, awards and other moments for the timeline.",
      of: [
        defineArrayMember({
          type: "object",
          name: "milestone",
          fields: [
            defineField({
              name: "title",
              title: "Title",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "organization",
              title: "Where",
              type: "string",
            }),
            defineField({ name: "date", title: "Date", type: "date" }),
            defineField({
              name: "type",
              title: "Type",
              type: "string",
              initialValue: "exhibit",
              options: {
                list: [
                  { title: "Exhibit", value: "exhibit" },
                  { title: "Honor or award", value: "honor" },
                  { title: "Education", value: "education" },
                  { title: "Work", value: "work" },
                ],
                layout: "radio",
              },
            }),
            defineField({
              name: "bullets",
              title: "Bullet points",
              type: "array",
              of: [defineArrayMember({ type: "string" })],
            }),
          ],
          preview: { select: { title: "title", subtitle: "organization" } },
        }),
      ],
    }),
    defineField({
      name: "fieldPhotos",
      title: "In the field photos",
      type: "array",
      group: "photos",
      description:
        "The first photo is shown large with the next two stacked beside it. Large photos are resized on upload.",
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
          description:
            "Free text, e.g. 2023 - 2025. Places it on the timeline.",
        }),
      ],
    }),
    defineField({
      name: "honors",
      title: "Honors & activities",
      type: "array",
      group: "press",
      description: "Listed beside your press features.",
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
