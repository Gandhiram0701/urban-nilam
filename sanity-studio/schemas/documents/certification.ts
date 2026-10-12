import { defineType, defineField } from "sanity";

export const certification = defineType({
  name: "certification",
  title: "Certification",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "mark", type: "string", description: "Short abbreviation shown as a monogram.", validation: (r) => r.required() }),
    defineField({ name: "subtitle", type: "string" }),
    defineField({ name: "logo", type: "image", fields: [{ name: "alt", type: "string" }] }),
    defineField({ name: "displayed", type: "boolean", title: "Show on Home certifications grid?", initialValue: true }),
    defineField({ name: "sortOrder", type: "number", initialValue: 100 }),
  ],
  orderings: [
    { title: "Sort order", name: "sortOrder", by: [{ field: "sortOrder", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", subtitle: "subtitle", mark: "mark" },
    prepare: ({ title, subtitle, mark }) => ({
      title: `${mark} — ${title}`,
      subtitle,
    }),
  },
});
