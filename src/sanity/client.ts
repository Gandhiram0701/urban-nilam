import { createClient } from "next-sanity";

/**
 * Sanity read client. Server + build-time only. For writes (preview mode etc.)
 * create a separate client with `token` + `useCdn: false`.
 *
 *   NEXT_PUBLIC_SANITY_PROJECT_ID = s9qzxi9w
 *   NEXT_PUBLIC_SANITY_DATASET    = production
 *
 * Missing projectId at build throws — intentional, so broken Vercel env is
 * loud rather than silently falling back to stale seed.
 */
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
if (!projectId) {
  throw new Error(
    "NEXT_PUBLIC_SANITY_PROJECT_ID is not set. Add it to .env.local or your Vercel env."
  );
}

/**
 * Server-only token. The dataset is marked "public" in the Sanity dashboard
 * but Sanity's newer App-SDK security model still requires an API token for
 * API reads (public assets are served over the CDN without one). This token
 * must be a project-scoped "Viewer" API token — create at
 * https://www.sanity.io/manage/project/{projectId}/api → Tokens.
 *
 * Local dev reads SANITY_API_READ_TOKEN from .env.local. Vercel reads from
 * the project's Environment Variables (set it in all three environments).
 *
 * NEVER prefix this with NEXT_PUBLIC_ — tokens must stay server-side.
 */
const token = process.env.SANITY_API_READ_TOKEN;

export const sanityClient = createClient({
  projectId,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-10-01",
  // useCdn: true in prod with a token is still fine — the token authenticates
  // the request and the CDN caches the authenticated response. useCdn: false
  // ensures freshly-imported docs show up immediately at the cost of ~50-100ms
  // per request.
  useCdn: false,
  token,
  perspective: "published",
});

