import { NextResponse } from "next/server";
import { createClient } from "next-sanity";
import { extractLayout } from "@/server/plot-extractor";

/**
 * POST /api/plots/extract
 * Body: { projectId: string }
 *
 * Fetches the project's `plotLayout.sourcePdf` asset, parses it with
 * pdfjs-dist, and writes the result to `plotLayout.extracted` via a
 * server-only write token. See docs/proposal3d.md §3.
 */

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is not set in the server environment`);
  return v;
}

function client(token: string) {
  if (!projectId) throw new Error("NEXT_PUBLIC_SANITY_PROJECT_ID is not set");
  return createClient({
    projectId,
    dataset,
    apiVersion: "2024-10-01",
    token,
    useCdn: false,
  });
}

/** Shape of the asset reference we read off the project doc. */
type ProjectShape = {
  _id: string;
  plotLayout?: {
    sourcePdf?: { asset?: { _ref?: string; url?: string } };
  };
};

async function resolveAssetUrl(sanity: ReturnType<typeof createClient>, project: ProjectShape): Promise<string> {
  const direct = project.plotLayout?.sourcePdf?.asset?.url;
  if (direct) return direct;
  const ref = project.plotLayout?.sourcePdf?.asset?._ref;
  if (!ref) throw new Error("plotLayout.sourcePdf is empty — upload a PDF first");
  // Resolve the file-asset by id to get its signed URL.
  const asset = await sanity.getDocument(ref);
  const url = (asset as { url?: string } | null)?.url;
  if (!url) throw new Error(`Could not resolve URL for asset ${ref}`);
  return url;
}

export async function POST(req: Request) {
  try {
    const writeToken = process.env.SANITY_WRITE_TOKEN;
    if (!writeToken) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "SANITY_WRITE_TOKEN is not set on the server. Add a Sanity Editor API token to .env.local (and Vercel env) before running extract.",
        },
        { status: 500 },
      );
    }

    const expectedSecret = process.env.SANITY_EXTRACT_SECRET;
    if (expectedSecret) {
      const got = req.headers.get("x-extract-secret");
      if (got !== expectedSecret) {
        return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
      }
    }

    const body = (await req.json().catch(() => ({}))) as { projectId?: string };
    const id = body.projectId;
    if (!id || typeof id !== "string") {
      return NextResponse.json({ ok: false, error: "projectId is required" }, { status: 400 });
    }

    requireEnv("NEXT_PUBLIC_SANITY_PROJECT_ID");
    const sanity = client(writeToken);

    const project = await sanity.getDocument<ProjectShape>(id);
    if (!project) {
      return NextResponse.json({ ok: false, error: `project ${id} not found` }, { status: 404 });
    }

    const assetUrl = await resolveAssetUrl(sanity, project);
    const pdfRes = await fetch(assetUrl);
    if (!pdfRes.ok) {
      return NextResponse.json(
        { ok: false, error: `failed to fetch PDF (${pdfRes.status})` },
        { status: 502 },
      );
    }
    const buf = await pdfRes.arrayBuffer();

    const { layout, warnings } = await extractLayout(buf);

    await sanity
      .patch(id)
      .set({ "plotLayout.extracted": layout })
      .commit({ autoGenerateArrayKeys: true });

    return NextResponse.json({
      ok: true,
      plots: layout.plots.length,
      blocks: layout.blocks.length,
      roads: layout.roads.length,
      warnings,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
