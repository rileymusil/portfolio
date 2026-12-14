import { defineArrayMember, defineField, defineType } from "sanity";
import { GEAR_CATEGORIES } from "@/lib/gear";
import { CompressedImageInput } from "@/sanity/components/CompressedImageInput";
import { richTextMembers } from "@/sanity/schemaTypes/richText";

/* One piece of gear in the collection at /about/gear/. */
export const gearItemType = defineType({
  name: "gearItem",
  title: "Gear item",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "e.g. the camera or lens model.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "category",
      title: "Category",
      type: "string",
      options: {
        list: GEAR_CATEGORIES.map((value) => ({ title: value, value })),
        layout: "radio",
      },
      initialValue: "Other",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "image",
      description:
        "Large photos are resized to 2400px on the long edge when uploaded.",
      options: { hotspot: true },
      components: { input: CompressedImageInput },
      fields: [defineField({ name: "alt", title: "Alt text", type: "string" })],
    }),
    defineField({
      name: "specs",
      title: "Specs line",
      type: "string",
      description: "A few key details on one line, e.g. sensor, focal length.",
    }),
    defineField({
      name: "story",
      title: "The story",
      type: "array",
      description:
        "A paragraph or two: where you got it, a shoot you remember, why it matters.",
      of: richTextMembers,
    }),
    defineField({
      name: "usedOn",
      title: "Used on (optional)",
      type: "array",
      description: "Projects on this site you shot with it.",
      of: [
        defineArrayMember({
          type: "object",
          name: "gearLink",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Link",
              type: "string",
              description:
                "A page on this site (/photography/event/) or a full URL.",
              validation: (rule) => rule.required(),
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "order",
      title: "Display order",
      type: "number",
      description: "Lower numbers show first.",
      initialValue: 0,
    }),
  ],
  orderings: [
    {
      title: "Display order",
      name: "orderAsc",
      by: [{ field: "order", direction: "asc" }],
    },
  ],
  preview: {
    select: { title: "name", subtitle: "category", media: "photo" },
  },
});
