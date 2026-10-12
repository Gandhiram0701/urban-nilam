import { defineType, defineField } from "sanity";

export const office = defineType({
  name: "office",
  title: "Office",
  type: "object",
  fields: [
    defineField({ name: "name", type: "string", title: "Label", validation: (r) => r.required() }),
    defineField({ name: "city", type: "string", title: "City", validation: (r) => r.required() }),
    defineField({ name: "address", type: "text", title: "Street address", rows: 2 }),
    defineField({ name: "coordinates", type: "string", title: "Coordinates", description: 'Format: "N 11.02° · E 76.96°"' }),
    defineField({ name: "isHQ", type: "boolean", title: "Head office?", initialValue: false }),
    defineField({ name: "mapEmbedUrl", type: "url", title: "Google Maps embed URL" }),
  ],
  preview: {
    select: { title: "name", subtitle: "city", isHQ: "isHQ" },
    prepare: ({ title, subtitle, isHQ }) => ({
      title,
      subtitle: `${subtitle}${isHQ ? " · HQ" : ""}`,
    }),
  },
});
