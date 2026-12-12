import { defineType, defineField } from "sanity";

/**
 * Plot layout for a project. Client uploads a vector PDF + a real-world
 * anchor, then runs the "Extract plots from PDF" document action to fill
 * `extracted`. See docs/proposal3d.md §2.
 */
export const plotLayout = defineType({
  name: "plotLayout",
  title: "Plot layout",
  type: "object",
  fields: [
    defineField({
      name: "sourcePdf",
      type: "file",
      title: "Layout PDF",
      options: { accept: "application/pdf" },
      description: "DTCP/approved layout PDF. Vector content required (CAD-generated, not scanned).",
    }),
    defineField({
      name: "front",
      type: "object",
      title: "Real-world anchor",
      description:
        "Lat/lon of a known plot and the layout bearing in degrees east of north. Optional for prototype — purely cosmetic for the renderer.",
      fields: [
        defineField({ name: "lat", type: "number" }),
        defineField({ name: "lon", type: "number" }),
        defineField({ name: "bearing", type: "number", initialValue: 0 }),
        defineField({ name: "anchorPlot", type: "number", initialValue: 1 }),
      ],
    }),
    defineField({
      name: "extracted",
      type: "object",
      title: "Extracted layout (auto-populated)",
      readOnly: true,
      fields: [
        defineField({ name: "version", type: "number" }),
        defineField({ name: "generatedAt", type: "datetime" }),
        defineField({ name: "unitsPerFoot", type: "number" }),
        defineField({ name: "bounds", type: "array", of: [{ type: "number" }] }),
        defineField({ name: "plots", type: "array", of: [{ type: "extractedPlot" }] }),
        defineField({ name: "blocks", type: "array", of: [{ type: "extractedBlock" }] }),
        defineField({ name: "roads", type: "array", of: [{ type: "extractedPath" }] }),
        defineField({ name: "buildings", type: "array", of: [{ type: "extractedPolygon" }] }),
        defineField({
          name: "entrance",
          type: "object",
          fields: [
            defineField({ name: "x", type: "number" }),
            defineField({ name: "y", type: "number" }),
          ],
        }),
        defineField({ name: "warnings", type: "array", of: [{ type: "string" }] }),
      ],
    }),
    defineField({
      name: "overrides",
      type: "array",
      title: "Plot overrides",
      of: [{ type: "plotOverride" }],
      description: "Status changes, renumbering, or hide flags on top of the extracted layout.",
    }),
    defineField({
      name: "statusKey",
      type: "object",
      title: "Status display labels",
      fields: [
        defineField({ name: "available", type: "string", initialValue: "Available" }),
        defineField({ name: "reserved", type: "string", initialValue: "Reserved" }),
        defineField({ name: "sold", type: "string", initialValue: "Sold" }),
      ],
    }),
    defineField({ name: "attribution", type: "string", initialValue: "" }),
  ],
  preview: {
    select: { plots: "extracted.plots" },
    prepare: ({ plots }) => ({
      title: "Plot layout",
      subtitle: plots?.length ? `${plots.length} plots extracted` : "Not extracted yet",
    }),
  },
});
