import { defineType, defineField } from "sanity";

/** Singleton — sanity-fields.md §2. */
export const homePage = defineType({
  name: "homePage",
  title: "Home Page",
  type: "document",
  fieldsets: [
    { name: "hero", title: "Hero", options: { collapsible: true } },
    { name: "pillars", title: "Why Urban Nilam", options: { collapsible: true } },
    { name: "philosophy", title: "Philosophy", options: { collapsible: true } },
    { name: "cert", title: "Certifications section copy", options: { collapsible: true, collapsed: true } },
    { name: "chosen", title: "Chosen Projects", options: { collapsible: true } },
  ],
  fields: [
    defineField({ name: "heroHeadline", type: "string", title: "Hero headline (first line)", initialValue: "Land,", validation: (r) => r.required(), fieldset: "hero" }),
    defineField({ name: "heroSubheadline", type: "string", title: "Hero italic phrase", initialValue: "considered.", fieldset: "hero" }),
    defineField({ name: "heroDescription", type: "text", title: "Hero body copy", rows: 3, validation: (r) => r.required(), fieldset: "hero" }),
    defineField({ name: "heroCtaPrimaryLabel", type: "string", initialValue: "View Projects →", fieldset: "hero" }),
    defineField({ name: "heroCtaPrimaryRoute", type: "string", initialValue: "/projects", fieldset: "hero" }),
    defineField({ name: "heroCtaSecondaryLabel", type: "string", initialValue: "Enquire on WhatsApp →", fieldset: "hero" }),
    defineField({ name: "heroCtaSecondaryRoute", type: "string", initialValue: "/contact", fieldset: "hero" }),
    defineField({ name: "regionBar", type: "array", of: [{ type: "regionTag" }], title: "Coordinate bar tags", fieldset: "hero" }),

    defineField({ name: "pillars", type: "array", of: [{ type: "reference", to: [{ type: "pillar" }] }], title: "Why Urban Nilam pillars", fieldset: "pillars" }),

    defineField({ name: "philosophyEyebrow", type: "string", initialValue: "[PHILOSOPHY · 001]", fieldset: "philosophy" }),
    defineField({ name: "philosophyQuote", type: "text", title: "Philosophy pull quote", rows: 4, validation: (r) => r.required(), fieldset: "philosophy" }),

    defineField({ name: "certHeadline", type: "string", initialValue: "Cleared, on paper.", fieldset: "cert" }),
    defineField({ name: "certDescription", type: "text", rows: 3, fieldset: "cert" }),
    defineField({ name: "certFootnote", type: "string", initialValue: "Regulatory memberships & project approvals.", fieldset: "cert" }),

    defineField({ name: "chosenHeadline", type: "string", initialValue: "A curated slate.", fieldset: "chosen" }),
    defineField({ name: "chosenProjectRefs", type: "array", of: [{ type: "reference", to: [{ type: "project" }] }], title: "Featured projects (max 6)", validation: (r) => r.max(6), fieldset: "chosen" }),
  ],
  preview: { prepare: () => ({ title: "Home Page" }) },
});
