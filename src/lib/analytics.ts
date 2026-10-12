/**
 * Analytics event helpers. Client-side only — call from "use client" components.
 * Safe when GA4 / Meta Pixel are not configured: calls become no-ops.
 *
 * Common events (keep this list short and stable):
 *   - project_view     — fires when a project detail page loads
 *   - enquiry_submit   — fires when the contact form submits successfully
 *   - whatsapp_click   — fires when a WhatsApp CTA is clicked
 */

type GAWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  fbq?: (...args: unknown[]) => void;
};

const w = (): GAWindow | undefined =>
  typeof window === "undefined" ? undefined : (window as GAWindow);

export type EventName = "project_view" | "enquiry_submit" | "whatsapp_click";

export function fireEvent(name: EventName, params: Record<string, unknown> = {}) {
  const win = w();
  if (!win) return;
  try {
    win.gtag?.("event", name, params);
    // Map our names to Meta's standard events where it makes sense.
    const metaMap: Partial<Record<EventName, string>> = {
      enquiry_submit: "Lead",
      whatsapp_click: "Contact",
      project_view: "ViewContent",
    };
    const metaName = metaMap[name];
    if (metaName) win.fbq?.("track", metaName, params);
  } catch {
    // Never let analytics throw into the UI.
  }
}
