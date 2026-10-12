import { defineType, defineField } from "sanity";

/** Icon keys must match the keys registered in src/components/icons/AmenityIcons.tsx. */
const ICON_KEYS = [
  { title: "Gated & secured", value: "gate" },
  { title: "Avenue roads", value: "road" },
  { title: "Landscaped park", value: "park" },
  { title: "Clubhouse", value: "clubhouse" },
  { title: "Overhead water", value: "water" },
  { title: "Underground power", value: "power" },
  { title: "Rainwater harvest", value: "rain" },
  { title: "Play area", value: "play" },
];

export const amenity = defineType({
  name: "amenity",
  title: "Amenity",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "subtitle", type: "string", description: 'e.g. "24×7 · CCTV"' }),
    defineField({
      name: "iconKey",
      type: "string",
      options: { list: ICON_KEYS, layout: "dropdown" },
      validation: (r) => r.required(),
    }),
  ],
  preview: { select: { title: "label", subtitle: "subtitle" } },
});
