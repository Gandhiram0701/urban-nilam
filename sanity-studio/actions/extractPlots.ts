import type { DocumentActionComponent, DocumentActionProps } from "sanity";

/**
 * Studio document action: POSTs the project id to /api/plots/extract. The
 * route handler on the site fetches the PDF asset, parses it with pdfjs-dist,
 * and writes `plotLayout.extracted` back to Sanity with a server-only write
 * token.
 *
 * SANITY_STUDIO_SITE_URL points to the site that owns the extract route (set
 * in Studio env). SANITY_STUDIO_EXTRACT_SECRET is a shared secret header.
 */
export const extractPlotsAction: DocumentActionComponent = (props: DocumentActionProps) => {
  if (props.type !== "project") return null;
  return {
    label: "Extract plots from PDF",
    tone: "primary",
    onHandle: async () => {
      try {
        const siteUrl = process.env.SANITY_STUDIO_SITE_URL || "http://localhost:3000";
        const secret = process.env.SANITY_STUDIO_EXTRACT_SECRET || "";
        const res = await fetch(`${siteUrl}/api/plots/extract`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(secret ? { "x-extract-secret": secret } : {}),
          },
          body: JSON.stringify({ projectId: props.id }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          // eslint-disable-next-line no-alert
          alert(`Extract failed (${res.status}): ${body?.error || res.statusText}`);
        } else {
          // eslint-disable-next-line no-alert
          alert(
            `Extracted ${body.plots ?? 0} plots, ${body.blocks ?? 0} blocks, ${body.roads ?? 0} roads.${
              body.warnings?.length ? `\n\nWarnings:\n- ${body.warnings.join("\n- ")}` : ""
            }`,
          );
        }
      } finally {
        props.onComplete();
      }
    },
  };
};
