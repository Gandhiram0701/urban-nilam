import { defineType, defineField } from "sanity";

export const teamMember = defineType({
  name: "teamMember",
  title: "Team member",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "role", type: "string", validation: (r) => r.required() }),
    defineField({ name: "photo", type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string" }] }),
    defineField({ name: "bio", type: "text", rows: 4 }),
    defineField({ name: "isFounder", type: "boolean", initialValue: false }),
    defineField({ name: "sortOrder", type: "number", initialValue: 100 }),
  ],
  orderings: [
    { title: "Sort order", name: "sortOrder", by: [{ field: "sortOrder", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", subtitle: "role", media: "photo", isFounder: "isFounder" },
    prepare: ({ title, subtitle, media, isFounder }) => ({
      title,
      subtitle: isFounder ? `${subtitle} · Founder` : subtitle,
      media,
    }),
  },
});
