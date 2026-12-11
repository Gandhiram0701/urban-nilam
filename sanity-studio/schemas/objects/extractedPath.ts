import { defineType, defineField } from "sanity";

export const extractedPath = defineType({
  name: "extractedPath",
  title: "Extracted path (road)",
  type: "object",
  fields: [
    defineField({
      name: "k",
      type: "string",
      title: "Class",
      options: {
        list: ["primary", "secondary", "tertiary", "internal"].map((v) => ({ title: v, value: v })),
      },
      initialValue: "internal",
    }),
    defineField({ name: "name", type: "string" }),
    defineField({ name: "w", type: "number", title: "Width (feet)" }),
    defineField({ name: "p", type: "array", of: [{ type: "number" }] }),
  ],
  preview: {
    select: { k: "k", name: "name", w: "w" },
    prepare: ({ k, name, w }) => ({
      title: name || `${k} road`,
      subtitle: w ? `${w} ft wide` : undefined,
    }),
  },
});
