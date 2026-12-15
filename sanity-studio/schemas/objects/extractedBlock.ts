import { defineType, defineField } from "sanity";

export const extractedBlock = defineType({
  name: "extractedBlock",
  title: "Extracted block",
  type: "object",
  fields: [
    defineField({ name: "id", type: "number" }),
    defineField({ name: "label", type: "string" }),
    defineField({ name: "plotRange", type: "array", of: [{ type: "number" }] }),
    defineField({ name: "bounds", type: "array", of: [{ type: "number" }] }),
  ],
  preview: {
    select: { label: "label", id: "id" },
    prepare: ({ label, id }) => ({ title: label || `Block ${id}` }),
  },
});
