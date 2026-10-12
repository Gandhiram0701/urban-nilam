import { defineType, defineField } from "sanity";

export const connectivityItem = defineType({
  name: "connectivityItem",
  title: "Connectivity item",
  type: "object",
  fields: [
    defineField({ name: "place", type: "string", validation: (r) => r.required() }),
    defineField({ name: "distance", type: "string", description: 'e.g. "42 km · 55 min"', validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: "place", subtitle: "distance" },
  },
});
