import { defineType, defineField } from "sanity";

export const extractedPolygon = defineType({
  name: "extractedPolygon",
  title: "Extracted polygon",
  type: "object",
  fields: [
    defineField({
      name: "kind",
      type: "string",
      options: {
        list: ["building", "hall", "lot", "water"].map((v) => ({ title: v, value: v })),
      },
    }),
    defineField({ name: "p", type: "array", of: [{ type: "number" }] }),
    defineField({ name: "label", type: "string" }),
  ],
  preview: {
    select: { kind: "kind", label: "label" },
    prepare: ({ kind, label }) => ({ title: label || kind }),
  },
});
