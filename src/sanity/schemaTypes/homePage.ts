import { defineArrayMember, defineField, defineType } from "sanity";
import { CompressedImageInput } from "@/sanity/components/CompressedImageInput";

/* Singleton, like the About page. The carousel's first slide is always the
   newest press entry on the About page; these slides follow it. */
export const HOME_PAGE_ID = "homePage";

export const homePageType = defineType({
  name: "homePage",
  title: "Homepage",
  type: "document",
  fields: [
    defineField({
      name: "slides",
      title: "Recent carousel slides",
      type: "array",
      description:
        "Shown after the newest press article, in this order. Only add work that is already published. Leave empty to use the built-in slides.",
      of: [
        defineArrayMember({
          type: "object",
          name: "slide",
          fields: [
            defineField({
              name: "tag",
              title: "Tag",
              type: "string",
              description: "e.g. New Project, Photography",
            }),
            defineField({
              name: "headline",
              title: "Headline",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "text",
              title: "One line of text",
              type: "string",
            }),
            defineField({
              name: "buttonLabel",
              title: "Button label",
              type: "string",
              description: "e.g. Watch, View gallery",
            }),
            defineField({
              name: "buttonHref",
              title: "Button link",
              type: "string",
              description:
                "A page on this site (/photography/portraits/) or a full URL.",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "image",
              title: "Image",
              type: "image",
              description:
                "Click the crop icon and set the hotspot on the subject so it stays in frame.",
              options: { hotspot: true },
              components: { input: CompressedImageInput },
              fields: [
                defineField({ name: "alt", title: "Alt text", type: "string" }),
              ],
            }),
          ],
          preview: {
            select: { title: "headline", subtitle: "tag", media: "image" },
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});
