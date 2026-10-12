import { defineType, defineField } from "sanity";

export const service = defineType({
  name: "service",
  title: "Service",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "sortOrder", type: "number", initialValue: 1 }),
  ],
  preview: {
    select: { title: "label", sortOrder: "sortOrder" },
    prepare: ({ title, sortOrder }) => ({ title: `${sortOrder}. ${title}` }),
  },
});
