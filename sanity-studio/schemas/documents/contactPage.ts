import { defineType, defineField } from "sanity";

/** Singleton — sanity-fields.md §5. */
export const contactPage = defineType({
  name: "contactPage",
  title: "Contact Page",
  type: "document",
  fields: [
    defineField({ name: "headline", type: "text", rows: 3, initialValue: "The quickest way is to WhatsApp us.", validation: (r) => r.required() }),
    defineField({
      name: "formProjectTypes",
      type: "array",
      of: [{ type: "string" }],
      title: "Project-type dropdown options",
      initialValue: [
        "Plotted development",
        "Independent home / villa",
        "Commercial",
        "A specific project",
      ],
    }),
    defineField({ name: "formSubmitLabel", type: "string", initialValue: "Send enquiry →" }),
    defineField({ name: "formFootnote", type: "string", initialValue: "We reply within one working day." }),
    defineField({ name: "formspreeEndpoint", type: "url", title: "Formspree endpoint URL", description: "Set once Formspree is configured (session 7)." }),
  ],
  preview: { prepare: () => ({ title: "Contact Page" }) },
});
