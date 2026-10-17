import { defineCliConfig } from "sanity/cli";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID ?? "s9qzxi9w";
const dataset = process.env.SANITY_STUDIO_DATASET ?? "production";

export default defineCliConfig({
  api: { projectId, dataset },
  // Studio URL — set once by `sanity deploy`. Pin here so re-deploys don't prompt.
  studioHost: "urban-nilam",
  autoUpdates: true,
});
