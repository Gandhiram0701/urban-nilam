import { defineType, defineField } from "sanity";

const TYPE_OPTIONS = [
  { title: "Plotted", value: "Plotted" },
  { title: "Villas", value: "Villas" },
  { title: "Gated community", value: "Gated community" },
  { title: "Commercial", value: "Commercial" },
];

const STATUS_OPTIONS = [
  { title: "Selling", value: "Selling" },
  { title: "Launching", value: "Launching" },
  { title: "Delivered", value: "Delivered" },
  { title: "Sold out", value: "Sold out" },
  { title: "Upcoming", value: "Upcoming" },
];

/** Project document — sanity-fields.md §3. */
export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fieldsets: [
    { name: "core", title: "Core", options: { collapsible: true } },
    { name: "media", title: "Images", options: { collapsible: true } },
    { name: "layout", title: "Land & layout", options: { collapsible: true } },
    { name: "legal", title: "Legal / approvals", options: { collapsible: true } },
    { name: "location", title: "Location & connectivity", options: { collapsible: true } },
    { name: "writeup", title: "Writeup / editorial", options: { collapsible: true } },
    { name: "amenitiesSet", title: "Amenities", options: { collapsible: true } },
    { name: "timeline", title: "Timeline / status", options: { collapsible: true, collapsed: true } },
  ],
  fields: [
    // Core
    defineField({ name: "name", type: "string", validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "slug", type: "slug", options: { source: "name", maxLength: 96 }, validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "sortOrder", type: "number", title: "Display order", validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "location", type: "string", description: '"ECR, Chennai"', validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "city", type: "string", validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "type", type: "string", options: { list: TYPE_OPTIONS, layout: "radio" }, validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "status", type: "string", options: { list: STATUS_OPTIONS, layout: "radio" }, validation: (r) => r.required(), fieldset: "core" }),
    defineField({ name: "tagline", type: "text", rows: 2, fieldset: "core" }),
    defineField({ name: "color", type: "string", title: "Dark card color", description: "Hex — e.g. #2d2a24", fieldset: "core" }),
    defineField({ name: "isFeatured", type: "boolean", title: "Featured on Home carousel", initialValue: false, fieldset: "core" }),

    // Media
    defineField({ name: "heroImage", type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string" }], validation: (r) => r.required(), fieldset: "media" }),
    defineField({ name: "galleryImages", type: "array", of: [{ type: "galleryImage" }], title: "Gallery images (5 recommended)", fieldset: "media" }),

    // Layout
    defineField({ name: "landArea", type: "string", description: 'e.g. "6.2 acres"', validation: (r) => r.required(), fieldset: "layout" }),
    defineField({ name: "config", type: "string", description: 'e.g. "4 BHK · 3,200 sqft"', fieldset: "layout" }),
    defineField({ name: "plotCount", type: "string", description: 'e.g. "12 plots"', fieldset: "layout" }),
    defineField({ name: "plotSizes", type: "string", description: 'e.g. "4,800 – 6,100 sqft"', fieldset: "layout" }),
    defineField({ name: "roadWidth", type: "string", fieldset: "layout" }),
    defineField({ name: "orientation", type: "string", fieldset: "layout" }),
    defineField({ name: "totalSqft", type: "string", title: "Total sqft (display)", fieldset: "layout" }),
    defineField({ name: "totalSqftNumber", type: "number", title: "Total sqft (for progress bar)", fieldset: "layout" }),
    defineField({ name: "soldSqft", type: "number", title: "Current sold sqft (live ticker start)", fieldset: "layout" }),
    defineField({ name: "masterPlanImage", type: "image", options: { hotspot: true }, fields: [{ name: "alt", type: "string" }], fieldset: "layout" }),
    defineField({ name: "planDescription", type: "text", rows: 4, fieldset: "layout" }),
    defineField({ name: "brochurePdf", type: "file", fieldset: "layout" }),
    defineField({
      name: "plotLayout",
      type: "plotLayout",
      title: "Plot explorer (PDF-driven)",
      fieldset: "layout",
    }),

    // Legal
    defineField({ name: "rera", type: "string", title: "RERA registration number", fieldset: "legal" }),
    defineField({ name: "approval", type: "string", title: "Approval bodies", description: 'e.g. "RERA + DTCP"', fieldset: "legal" }),
    defineField({ name: "coordinates", type: "string", description: 'e.g. "N 12.62° · E 80.19°"', fieldset: "legal" }),
    defineField({ name: "address", type: "text", rows: 3, validation: (r) => r.required(), fieldset: "legal" }),

    // Location
    defineField({ name: "googleMapsUrl", type: "url", fieldset: "location" }),
    defineField({ name: "connectivity", type: "array", of: [{ type: "connectivityItem" }], fieldset: "location" }),

    // Writeup
    defineField({ name: "overview", type: "text", rows: 3, title: "One-line overview", validation: (r) => r.required(), fieldset: "writeup" }),
    defineField({ name: "pullquote", type: "text", rows: 3, title: "Founder pullquote about this project", fieldset: "writeup" }),
    defineField({ name: "body", type: "blockContent", title: "Writeup body (rich text)", fieldset: "writeup" }),

    // Amenities
    defineField({ name: "amenities", type: "array", of: [{ type: "amenity" }], title: "Project amenities", fieldset: "amenitiesSet" }),

    // Timeline
    defineField({ name: "launchTimeline", type: "string", description: 'e.g. "Q4 2026" — for Planned projects', fieldset: "timeline" }),
    defineField({ name: "deliveryYear", type: "string", description: 'e.g. "2022" — for Completed projects', fieldset: "timeline" }),
  ],
  orderings: [
    { title: "Sort order", name: "sortOrder", by: [{ field: "sortOrder", direction: "asc" }] },
    { title: "Name A–Z", name: "nameAsc", by: [{ field: "name", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", city: "city", type: "type", status: "status", media: "heroImage" },
    prepare: ({ title, city, type, status, media }) => ({
      title,
      subtitle: `${city} · ${type} · ${status}`,
      media,
    }),
  },
});
