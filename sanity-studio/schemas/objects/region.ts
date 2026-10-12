import { defineType, defineField } from "sanity";

export const region = defineType({
  name: "region",
  title: "Regional presence",
  type: "object",
  fields: [
    defineField({ name: "city", type: "string", validation: (r) => r.required() }),
    defineField({ name: "coordinates", type: "string", description: 'e.g. "N 13.04° · E 80.25°"' }),
    defineField({ name: "subtitleTag", type: "string", description: 'e.g. "— UPCOMING"' }),
    defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: "city", subtitle: "coordinates" },
  },
});
