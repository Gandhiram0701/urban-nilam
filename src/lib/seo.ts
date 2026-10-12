/**
 * SEO helpers — one place for canonical URL, Open Graph defaults, Twitter card
 * defaults, and JSON-LD builders. Keep title case consistent and under 70 chars.
 */
import type { Metadata } from "next";
import type { Project, SiteSettings } from "@/types";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://urbannilam.com").replace(/\/$/, "");
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.png`;

export const siteUrl = SITE_URL;

export function canonical(path = ""): string {
  const normalised = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalised === "/" ? "" : normalised}`;
}

interface PageMetaInput {
  title: string;
  description: string;
  path?: string;
  ogImage?: string;
}

/** Compose the Metadata object with sensible OG + Twitter defaults. */
export function pageMetadata({ title, description, path = "/", ogImage }: PageMetaInput): Metadata {
  const url = canonical(path);
  const image = ogImage ?? DEFAULT_OG_IMAGE;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "Urban Nilam",
      locale: "en_IN",
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/* -------------------------------------------------------------------------
 * JSON-LD builders
 * -----------------------------------------------------------------------*/

export function organisationJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: settings.siteName,
    legalName: settings.legalEntity,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.png`,
    foundingDate: String(settings.foundedYear),
    telephone: settings.whatsapp,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.headOfficeAddress,
      addressLocality: settings.offices.find((o) => o.isHQ)?.city ?? "Coimbatore",
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    sameAs: settings.social?.map((s) => s.url).filter(Boolean) ?? [],
    areaServed: settings.offices.map((o) => ({
      "@type": "City",
      name: o.city,
    })),
  };
}

export function projectJsonLd(project: Project) {
  const name = project.name.replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name,
    url: canonical(`/projects/${project.slug}`),
    description: project.tagline || project.overview?.slice(0, 300),
    image: project.img,
    // Prefer the real delivery year; fall back to a stable sentinel so static
    // generation doesn't fail cacheComponents on `new Date()`.
    datePosted: `${project.deliveryYear ?? "2026"}-01-01`,
    offers: project.rera
      ? {
          "@type": "Offer",
          availability:
            project.status === "Sold out"
              ? "https://schema.org/SoldOut"
              : project.status === "Delivered"
                ? "https://schema.org/Discontinued"
                : "https://schema.org/InStock",
          category: project.type,
          businessFunction: "https://schema.org/Sell",
        }
      : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: project.address,
      addressLocality: project.city,
      addressRegion: "Tamil Nadu",
      addressCountry: "IN",
    },
    additionalProperty: [
      project.landArea ? { "@type": "PropertyValue", name: "Land area", value: project.landArea } : null,
      project.plotCount ? { "@type": "PropertyValue", name: "Plot count", value: project.plotCount } : null,
      project.plotSizes ? { "@type": "PropertyValue", name: "Plot sizes", value: project.plotSizes } : null,
      project.rera ? { "@type": "PropertyValue", name: "RERA", value: project.rera } : null,
    ].filter(Boolean),
  };
}

/** Serialise JSON-LD safely — escape </script> tags that could break out. */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
