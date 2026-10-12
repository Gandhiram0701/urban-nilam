import { defineType, defineField } from "sanity";

export const legalLink = defineType({
  name: "legalLink",
  title: "Legal link",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "url", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "url" } },
});
