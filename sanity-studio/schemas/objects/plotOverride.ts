import { defineType, defineField } from "sanity";

export const plotOverride = defineType({
  name: "plotOverride",
  title: "Plot override",
  type: "object",
  fields: [
    defineField({ name: "no", type: "number", title: "Plot no.", validation: (r) => r.required() }),
    defineField({
      name: "status",
      type: "string",
      options: {
        list: [
          { title: "Available", value: "av" },
          { title: "Reserved", value: "res" },
          { title: "Sold", value: "sold" },
        ],
      },
    }),
    defineField({ name: "hide", type: "boolean", initialValue: false }),
    defineField({ name: "label", type: "string" }),
  ],
  preview: {
    select: { no: "no", status: "status", hide: "hide" },
    prepare: ({ no, status, hide }) => ({
      title: `Plot ${no}`,
      subtitle: hide ? "hidden" : status || "—",
    }),
  },
});
