import { defineType, defineField } from "sanity";

/** Singleton — sanity-fields.md §7. */
export const projectsPage = defineType({
  name: "projectsPage",
  title: "Projects Page",
  type: "document",
  fields: [
    defineField({ name: "headline", type: "string", initialValue: "Drive the catalogue.", validation: (r) => r.required() }),
    defineField({ name: "description", type: "text", rows: 3 }),
    defineField({ name: "completedSectionTitle", type: "string", initialValue: "Handed over." }),
    defineField({ name: "ongoingSectionTitle", type: "string", initialValue: "Live inventory." }),
    defineField({ name: "plannedSectionTitle", type: "string", initialValue: "Coming to the ground." }),
    defineField({ name: "plannedCtaCopy", type: "string", initialValue: "Register interest — WhatsApp us first" }),
    defineField({ name: "moreProjectsCopy", type: "text", rows: 2, initialValue: "The road stretches forward." }),
  ],
  preview: { prepare: () => ({ title: "Projects Page" }) },
});
