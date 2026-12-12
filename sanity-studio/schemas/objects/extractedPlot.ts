import { defineType, defineField } from "sanity";

export const extractedPlot = defineType({
  name: "extractedPlot",
  title: "Extracted plot",
  type: "object",
  fields: [
    defineField({ name: "no", type: "number", title: "Plot no." }),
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
      initialValue: "av",
    }),
    defineField({ name: "poly", type: "array", of: [{ type: "number" }], title: "Polygon (flat x,y pairs, feet)" }),
    defineField({ name: "box", type: "array", of: [{ type: "number" }], title: "AABB [xmin,ymin,xmax,ymax]" }),
    defineField({ name: "areaSqft", type: "number" }),
    defineField({ name: "blockId", type: "number" }),
  ],
  preview: {
    select: { no: "no", status: "status", areaSqft: "areaSqft" },
    prepare: ({ no, status, areaSqft }) => ({
      title: `Plot ${no ?? "—"}`,
      subtitle: `${status ?? "?"} · ${areaSqft ? `${Math.round(areaSqft)} sq ft` : "—"}`,
    }),
  },
});
