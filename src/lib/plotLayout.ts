/**
 * Content reader for plot layouts. Separate from src/lib/content.ts so the
 * explorer feature stays self-contained — add fields here (not to content.ts)
 * if the explorer ever needs more Sanity data.
 */

import { sanityClient } from "@/sanity/client";
import type { ExtractedLayout, PlotOverride } from "@/server/plot-extractor/types";

type PlotLayoutDoc = {
  _id: string;
  slug: string;
  name: string;
  plotLayout?: {
    extracted?: ExtractedLayout;
    overrides?: PlotOverride[];
    statusKey?: { available?: string; reserved?: string; sold?: string };
    attribution?: string;
    front?: { lat?: number; lon?: number; bearing?: number };
  };
};

const PROJECT_PLOT_LAYOUT_QUERY = /* groq */ `
*[_type == "project" && slug.current == $slug][0]{
  _id,
  "slug": slug.current,
  name,
  plotLayout {
    front, statusKey, attribution,
    extracted,
    overrides
  }
}
`;

const FIRST_PROJECT_WITH_LAYOUT_QUERY = /* groq */ `
*[_type == "project" && defined(plotLayout.extracted.plots)][0]{
  _id,
  "slug": slug.current,
  name,
  plotLayout {
    front, statusKey, attribution,
    extracted,
    overrides
  }
}
`;

export async function getProjectPlotLayout(slug: string): Promise<PlotLayoutDoc | null> {
  "use cache";
  const doc = await sanityClient.fetch<PlotLayoutDoc | null>(
    PROJECT_PLOT_LAYOUT_QUERY,
    { slug },
  );
  return doc;
}

export async function getFirstProjectWithLayout(): Promise<PlotLayoutDoc | null> {
  "use cache";
  try {
    return await sanityClient.fetch<PlotLayoutDoc | null>(FIRST_PROJECT_WITH_LAYOUT_QUERY);
  } catch {
    return null;
  }
}
