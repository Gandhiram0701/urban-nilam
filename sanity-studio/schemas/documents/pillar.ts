import { defineType, defineField } from "sanity";

const ICON_KEYS = [
  { title: "Clear title (document + check)", value: "title" },
  { title: "Transparency (₹ circle)", value: "pricing" },
  { title: "Value / amenities (bar chart)", value: "amenities" },
];

export const pillar = defineType({
  name: "pillar",
  title: "Pillar",
  type: "document",
  fields: [
    defineField({ name: "tag", type: "string", description: 'e.g. "[01 · CLEAR TITLE]"', validation: (r) => r.required() }),
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "body", type: "text", rows: 4, validation: (r) => r.required() }),
    defineField({ name: "iconKey", type: "string", options: { list: ICON_KEYS, layout: "dropdown" }, validation: (r) => r.required() }),
    defineField({ name: "sortOrder", type: "number", initialValue: 100 }),
  ],
  orderings: [
    { title: "Sort order", name: "sortOrder", by: [{ field: "sortOrder", direction: "asc" }] },
  ],
  preview: {
    select: { title: "title", subtitle: "tag", iconKey: "iconKey" },
    prepare: ({ title, subtitle, iconKey }) => ({
      title,
      subtitle: `${subtitle} · ${iconKey}`,
    }),
  },
});
