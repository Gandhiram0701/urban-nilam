import { defineType, defineField } from "sanity";

export const stat = defineType({
  name: "stat",
  title: "Stat",
  type: "object",
  fields: [
    defineField({ name: "tag", type: "string", description: 'Eyebrow label e.g. "[SINCE 2021]"', validation: (r) => r.required() }),
    defineField({ name: "value", type: "number", validation: (r) => r.required() }),
    defineField({ name: "suffix", type: "string", description: 'e.g. "+", "M"' }),
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: "label", value: "value", suffix: "suffix", tag: "tag" },
    prepare: ({ title, value, suffix, tag }) => ({
      title: `${value}${suffix ?? ""} — ${title}`,
      subtitle: tag,
    }),
  },
});
