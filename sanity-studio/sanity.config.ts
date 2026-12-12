/**
 * Urban Nilam — Sanity Studio v3 config.
 *
 * `projectId` is intentionally left as a placeholder until the correct Sanity
 * account logs in (TOTP recovery pending). Replace with the real ID once the
 * project is created under organization `o3ptayn4q`, OR set
 * SANITY_STUDIO_PROJECT_ID in `.env.local` to override.
 */
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemas";
import { deskStructure } from "./structure";
import { extractPlotsAction } from "./actions/extractPlots";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? "s9qzxi9w";
const dataset = process.env.SANITY_STUDIO_DATASET ?? "production";

export default defineConfig({
  name: "urban-nilam",
  title: "Urban Nilam",
  projectId,
  dataset,
  plugins: [
    structureTool({ structure: deskStructure }),
    visionTool({ defaultApiVersion: "2024-10-01" }),
  ],
  schema: { types: schemaTypes },
  document: {
    actions: (prev, ctx) =>
      ctx.schemaType === "project" ? [...prev, extractPlotsAction] : prev,
  },
});
