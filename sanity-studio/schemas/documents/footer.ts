import { defineType, defineField } from "sanity";

/** Singleton — sanity-fields.md §6. */
export const footer = defineType({
  name: "footer",
  title: "Footer",
  type: "document",
  fields: [
    defineField({ name: "tagline", type: "string", initialValue: "Foundation for generations." }),
    defineField({ name: "locationLine", type: "string", initialValue: "Coimbatore · Chennai · Tamil Nadu." }),
    defineField({ name: "copyrightEntity", type: "string", initialValue: "NILAM URBAN SPACES LLP", validation: (r) => r.required() }),
    defineField({ name: "copyrightYear", type: "number", initialValue: 2026 }),
    defineField({ name: "madeInLabel", type: "string", initialValue: "MADE IN COIMBATORE · N 11.02° · E 76.96°" }),
    defineField({ name: "footerLinks", type: "array", of: [{ type: "navItem" }] }),
    defineField({ name: "legalLinks", type: "array", of: [{ type: "legalLink" }] }),
  ],
  preview: { prepare: () => ({ title: "Footer" }) },
});
