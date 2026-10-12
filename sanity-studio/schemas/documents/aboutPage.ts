import { defineType, defineField } from "sanity";

/** Singleton — sanity-fields.md §4. */
export const aboutPage = defineType({
  name: "aboutPage",
  title: "About Page",
  type: "document",
  fieldsets: [
    { name: "hero", title: "Hero", options: { collapsible: true } },
    { name: "story", title: "Story", options: { collapsible: true } },
    { name: "founder", title: "Founder quote", options: { collapsible: true } },
    { name: "values", title: "Values band", options: { collapsible: true } },
    { name: "regional", title: "Regional presence", options: { collapsible: true } },
    { name: "closing", title: "Closing CTA", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({ name: "heroImage", type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string" }], fieldset: "hero" }),
    defineField({ name: "heroHeadline", type: "text", title: "Hero headline (multi-line)", initialValue: "Foundation for generations.", rows: 3, validation: (r) => r.required(), fieldset: "hero" }),
    defineField({ name: "establishedLabel", type: "string", title: "Top-right eyebrow", description: 'e.g. "EST · 2021 — TAMIL NADU"', fieldset: "hero" }),
    defineField({ name: "services", type: "array", of: [{ type: "service" }], title: "Services list", fieldset: "hero" }),

    defineField({ name: "storyImage", type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string" }], fieldset: "story" }),
    defineField({ name: "storyImageCaption", type: "string", title: "Image caption", description: 'e.g. "HEAD OFFICE · COIMBATORE"', fieldset: "story" }),
    defineField({ name: "storyHeadline", type: "string", initialValue: "The Urban Nilam story.", validation: (r) => r.required(), fieldset: "story" }),
    defineField({ name: "storyBody", type: "blockContent", title: "Story body (rich text)", validation: (r) => r.required(), fieldset: "story" }),

    defineField({ name: "founderQuote", type: "text", title: "Founder quote", rows: 4, fieldset: "founder" }),
    defineField({ name: "founderAttribution", type: "string", title: "Attribution line", description: "Leave blank to hide the attribution.", fieldset: "founder" }),

    defineField({ name: "valuesHeadline", type: "string", initialValue: "Creating spaces that stand up on paper.", fieldset: "values" }),
    defineField({ name: "valuesDescription", type: "text", rows: 3, fieldset: "values" }),
    defineField({ name: "valuesPillars", type: "array", of: [{ type: "reference", to: [{ type: "pillar" }] }], title: "Values pillars (reuse Home's)", fieldset: "values" }),

    defineField({ name: "regionalPresence", type: "array", of: [{ type: "region" }], title: "Regions", fieldset: "regional" }),

    defineField({ name: "closingHeadline", type: "string", initialValue: "Homes begin with the right ground.", fieldset: "closing" }),
    defineField({ name: "closingCtaPrimaryLabel", type: "string", initialValue: "WhatsApp us →", fieldset: "closing" }),
    defineField({ name: "closingCtaSecondaryLabel", type: "string", initialValue: "Enquire →", fieldset: "closing" }),
  ],
  preview: { prepare: () => ({ title: "About Page" }) },
});
