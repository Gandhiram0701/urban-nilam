import { defineType, defineField } from "sanity";

/** Singleton — sanity-fields.md §1. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site Settings",
  type: "document",
  fieldsets: [
    { name: "brand", title: "Brand", options: { collapsible: true, collapsed: false } },
    { name: "contact", title: "Contact", options: { collapsible: true, collapsed: false } },
    { name: "stats", title: "Home stats", options: { collapsible: true, collapsed: true } },
    { name: "legal", title: "Legal / global copy", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    defineField({ name: "siteName", type: "string", title: "Site name", initialValue: "Urban Nilam", validation: (r) => r.required(), fieldset: "brand" }),
    defineField({ name: "tagline", type: "string", title: "Brand tagline", initialValue: "Foundation for generations.", fieldset: "brand" }),
    defineField({ name: "logo", type: "image", title: "Logo (SVG/PNG)", fieldset: "brand", options: { hotspot: false }, fields: [{ name: "alt", type: "string" }] }),
    defineField({ name: "foundedYear", type: "number", title: "Founded year", initialValue: 2021, validation: (r) => r.required(), fieldset: "brand" }),
    defineField({ name: "founderName", type: "string", title: "Founder name", description: "Leave blank to hide founder attribution on About.", fieldset: "brand" }),
    defineField({ name: "marqueeText", type: "string", title: "Marquee text", initialValue: "Every plot, cleared for a longer horizon.", validation: (r) => r.required(), fieldset: "brand" }),

    defineField({ name: "whatsappNumber", type: "string", title: "WhatsApp (international format)", description: "e.g. +919841296576", validation: (r) => r.required(), fieldset: "contact" }),
    defineField({ name: "phoneNumber", type: "string", title: "Office phone", description: "Blank → Contact 'Call' CTA hidden.", fieldset: "contact" }),
    defineField({ name: "email", type: "string", title: "Email", fieldset: "contact" }),
    defineField({ name: "enquiryResponseTime", type: "string", title: "Enquiry response time copy", initialValue: "We reply within one working day.", fieldset: "contact" }),
    defineField({ name: "offices", type: "array", of: [{ type: "office" }], title: "Offices", validation: (r) => r.min(1), fieldset: "contact" }),
    defineField({ name: "socialLinks", type: "array", of: [{ type: "socialLink" }], title: "Social links", fieldset: "contact" }),

    defineField({ name: "stats", type: "array", of: [{ type: "stat" }], title: "Home stats", description: "Four cards on the Home counter.", validation: (r) => r.max(4), fieldset: "stats" }),
    defineField({ name: "certifications", type: "array", of: [{ type: "reference", to: [{ type: "certification" }] }], title: "Certifications", fieldset: "stats" }),

    defineField({ name: "legalEntity", type: "string", title: "Legal entity name", initialValue: "NILAM URBAN SPACES LLP", fieldset: "legal" }),
    defineField({ name: "navigationItems", type: "array", of: [{ type: "navItem" }], title: "Nav items", fieldset: "legal" }),
  ],
  preview: {
    prepare: () => ({ title: "Site Settings" }),
  },
});
