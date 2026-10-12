import { defineType, defineField } from "sanity";

export const navItem = defineType({
  name: "navItem",
  title: "Nav item",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "route", type: "string", validation: (r) => r.required(), description: "e.g. /projects" }),
    defineField({ name: "isExternal", type: "boolean", initialValue: false }),
  ],
  preview: { select: { title: "label", subtitle: "route" } },
});
