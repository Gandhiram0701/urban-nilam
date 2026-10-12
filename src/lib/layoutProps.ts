/**
 * Server-only selectors that project `SiteSettings` down to each layout
 * component's prop shape. Server-only so a client component (Navbar / FAB)
 * can accept its props without importing anything from a server module.
 */
import type { SiteSettings } from "@/types";

export function pickNavbarProps(s: SiteSettings) {
  return {
    siteName: s.siteName,
    foundedYear: s.foundedYear,
    whatsappDigits: s.whatsapp.replace(/\D/g, ""),
  };
}

export function pickFooterProps(s: SiteSettings) {
  return {
    siteName: s.siteName,
    tagline: s.tagline,
    legalEntity: s.legalEntity,
    offices: s.offices,
  };
}

export function pickFabProps(s: SiteSettings) {
  return { whatsappDigits: s.whatsapp.replace(/\D/g, "") };
}
