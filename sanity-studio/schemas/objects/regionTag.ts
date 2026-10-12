import { defineType, defineField } from "sanity";

export const regionTag = defineType({
  name: "regionTag",
  title: "Region tag (coordinate bar)",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required(), description: 'e.g. "[01] — Chennai"' }),
  ],
  preview: { select: { title: "label" } },
});
