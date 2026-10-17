/**
 * Content access layer — the single bridge between the Next.js app and Sanity.
 * All pages/components read from here; nothing else touches `@sanity/client`.
 *
 * Switched over from `src/data/*` seed arrays in session 6. If you're adding a
 * new content need:
 *   - add the GROQ to `src/sanity/queries.ts`
 *   - add a getter here that maps the raw response to the typed shape
 *   - never import from `@/data/*` outside `scripts/export-seed-to-ndjson.ts`
 *
 * Caching: every getter opts into Next 16's Cache Components with `"use cache"`.
 * cacheComponents is on in next.config.ts, so uncached fetches would fail the
 * build. Default cacheLife is "default" (~1h stale, revalidate on next hit).
 * Adjust per-getter if we need faster freshness later.
 */

import { sanityClient } from "@/sanity/client";
import { urlForImage, isSanityImage } from "@/sanity/image";
import {
  SITE_SETTINGS_QUERY,
  PILLARS_QUERY,
  ALL_PROJECTS_QUERY,
  FEATURED_PROJECTS_QUERY,
  PROJECT_BY_SLUG_QUERY,
  PROJECT_SLUGS_QUERY,
} from "@/sanity/queries";
import type {
  Project,
  SiteSettings,
  Pillar,
  Amenity,
  ConnectivityItem,
  GalleryImage,
  PortableTextBlock,
} from "@/types";

/* ------------------------------------------------------------------
 * Fallback assets (while client hasn't uploaded real photography)
 * -----------------------------------------------------------------*/

const PLACEHOLDER_HEROES = [
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1472224371017-08207f84aaae?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1448630360428-65456885c650?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1465379944081-7f47de8d74ac?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=80",
];

function resolveHero(heroImage: unknown, n: number, width = 2000): string {
  if (isSanityImage(heroImage)) {
    return urlForImage(heroImage).width(width).auto("format").fit("crop").url();
  }
  const idx = ((n ?? 1) - 1 + PLACEHOLDER_HEROES.length) % PLACEHOLDER_HEROES.length;
  return PLACEHOLDER_HEROES[idx];
}

/* ------------------------------------------------------------------
 * Default sets — used when a project doesn't override
 * -----------------------------------------------------------------*/

const DEFAULT_AMENITIES: Amenity[] = [
  { label: "Gated & secured", subtitle: "24×7 · CCTV", iconKey: "gate" },
  { label: "30 ft avenue roads", subtitle: "BLACKTOPPED", iconKey: "road" },
  { label: "Landscaped park", subtitle: "NATIVE PLANTING", iconKey: "park" },
  { label: "Clubhouse", subtitle: "GYM · LOUNGE", iconKey: "clubhouse" },
  { label: "Overhead water", subtitle: "METRO + BORE", iconKey: "water" },
  { label: "Underground power", subtitle: "NO POLES", iconKey: "power" },
  { label: "Rainwater harvest", subtitle: "PER PLOT", iconKey: "rain" },
  { label: "Play area", subtitle: "CHILDREN", iconKey: "play" },
];

const DEFAULT_CONNECTIVITY: ConnectivityItem[] = [
  { place: "NH48 highway", distance: "8 min" },
  { place: "International school", distance: "12 min" },
  { place: "City centre", distance: "35 min" },
  { place: "Airport", distance: "55 min" },
  { place: "Nearest hospital", distance: "18 min" },
];

const SERVICES_FALLBACK: string[] = [
  "Plotted development",
  "Villa communities",
  "Independent homes",
  "Commercial Buildings",
];

/* ------------------------------------------------------------------
 * Mappers — Sanity response → typed Project / SiteSettings
 * -----------------------------------------------------------------*/

type RawProject = {
  slug: string | null;
  n: number | null;
  name: string | null;
  location: string | null;
  city: string | null;
  type: string | null;
  status: string | null;
  color: string | null;
  heroImage: unknown;
  tagline: string | null;
  landArea: string | null;
  config: string | null;
  approval: string | null;
  rera: string | null;
  coords: string | null;
  address: string | null;
  overview: string | null;
  planCopy: string | null;
  plotCount: string | null;
  plotSizes: string | null;
  roadWidth: string | null;
  orientation: string | null;
  totalSqft: string | null;
  totalSqftNumber: number | null;
  soldSqft: number | null;
  pullquote: string | null;
  body: PortableTextBlock[] | null;
  mapsLink: string | null;
  isFeatured: boolean | null;
  deliveryYear: string | null;
  launchTimeline: string | null;
  connectivity: ConnectivityItem[] | null;
  amenities: Amenity[] | null;
  galleryImages: Array<{ image: unknown; label: string | null }> | null;
};

function mapProject(r: RawProject): Project {
  const n = r.n ?? 0;
  const gallery: GalleryImage[] = (r.galleryImages ?? []).map((g, i) => ({
    src: isSanityImage(g.image)
      ? urlForImage(g.image).width(2000).auto("format").fit("crop").url()
      : "",
    label: g.label ?? `Site view ${i + 1}`,
    alt: g.label ?? undefined,
  }));
  return {
    slug: r.slug ?? "",
    n,
    name: r.name ?? "",
    location: r.location ?? "",
    city: r.city ?? "",
    type: (r.type ?? "") as Project["type"],
    status: (r.status ?? "") as Project["status"],
    color: r.color ?? "#2d2a24",
    img: resolveHero(r.heroImage, n),
    tagline: r.tagline ?? "",
    landArea: r.landArea ?? "",
    config: r.config ?? "",
    approval: r.approval ?? "",
    rera: r.rera ?? "",
    coords: r.coords ?? "",
    address: r.address ?? "",
    overview: r.overview ?? "",
    planCopy: r.planCopy ?? "",
    plotCount: r.plotCount ?? "",
    plotSizes: r.plotSizes ?? "",
    roadWidth: r.roadWidth ?? "",
    orientation: r.orientation ?? "",
    totalSqft: r.totalSqft ?? "",
    totalSqftNumber: r.totalSqftNumber ?? undefined,
    soldSqft: r.soldSqft ?? 0,
    pullquote: r.pullquote ?? "",
    body: r.body ?? [],
    mapsLink: r.mapsLink ?? undefined,
    isFeatured: r.isFeatured ?? false,
    deliveryYear: r.deliveryYear ?? undefined,
    launchTimeline: r.launchTimeline ?? undefined,
    connectivity: r.connectivity ?? [],
    amenities: r.amenities ?? [],
    galleryImages: gallery,
  };
}

type RawSettings = {
  siteName: string | null;
  tagline: string | null;
  foundedYear: number | null;
  founderName: string | null;
  marqueeText: string | null;
  whatsappNumber: string | null;
  phoneNumber: string | null;
  email: string | null;
  enquiryResponseTime: string | null;
  legalEntity: string | null;
  offices:
    | Array<{
        name: string;
        city: string;
        address?: string;
        coordinates?: string;
        isHQ?: boolean;
      }>
    | null;
  stats:
    | Array<{ tag: string; value: number; suffix: string; label: string }>
    | null;
  certifications:
    | Array<{
        mark: string;
        name: string;
        subtitle: string;
        displayed?: boolean;
      }>
    | null;
};

function mapSettings(r: RawSettings | null): SiteSettings {
  const offices = (r?.offices ?? []).map((o) => ({
    name: o.name,
    city: o.city,
    address: o.address,
    coordinates: o.coordinates,
    isHQ: Boolean(o.isHQ),
  }));
  const hq = offices.find((o) => o.isHQ);
  return {
    siteName: r?.siteName ?? "Urban Nilam",
    tagline: r?.tagline ?? "Foundation for generations.",
    phone: r?.phoneNumber ?? "",
    whatsapp: r?.whatsappNumber ?? "",
    email: r?.email ?? undefined,
    headOfficeAddress: hq?.address ?? `${hq?.city ?? "Coimbatore"}, Tamil Nadu`,
    marqueeText: r?.marqueeText ?? "",
    founderName: r?.founderName ?? "",
    founderQuote: "", // schema has no top-level founderQuote on siteSettings; About page carries it
    foundedYear: r?.foundedYear ?? 2021,
    legalEntity: r?.legalEntity ?? "",
    offices,
    certifications: (r?.certifications ?? [])
      // Dereferenced items can be null if a ref is broken; and the `displayed`
      // field can be explicitly false. Drop both before mapping.
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .filter((c) => c.displayed !== false)
      .map((c) => ({
        mark: c.mark,
        name: c.name,
        subtitle: c.subtitle,
      })),
    stats: r?.stats ?? [],
    social: [],
  };
}

/* ------------------------------------------------------------------
 * Site-wide getters
 * -----------------------------------------------------------------*/

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  const data = await sanityClient.fetch<RawSettings | null>(SITE_SETTINGS_QUERY);
  return mapSettings(data);
}

export async function getPillars(): Promise<Pillar[]> {
  "use cache";
  const data = await sanityClient.fetch<Pillar[]>(PILLARS_QUERY);
  return data ?? [];
}

export async function getServices(): Promise<string[]> {
  "use cache";
  // Services live inside aboutPage.services[]. Keep a simple top-level getter
  // so Agent-Static can call it without knowing the shape.
  const data = await sanityClient.fetch<Array<{ label: string }> | null>(
    `*[_type == "aboutPage"][0].services[] | order(sortOrder asc) { label }`
  );
  const list = data?.map((s) => s.label).filter(Boolean) ?? [];
  return list.length > 0 ? list : SERVICES_FALLBACK;
}

export async function getDefaultAmenities(): Promise<Amenity[]> {
  "use cache";
  return DEFAULT_AMENITIES;
}

export async function getDefaultConnectivity(): Promise<ConnectivityItem[]> {
  "use cache";
  return DEFAULT_CONNECTIVITY;
}

/* ------------------------------------------------------------------
 * Projects
 * -----------------------------------------------------------------*/

export async function getProjects(): Promise<Project[]> {
  "use cache";
  const data = await sanityClient.fetch<RawProject[]>(ALL_PROJECTS_QUERY);
  return (data ?? []).map(mapProject);
}

/** Alias — "all" and "published" are the same once Sanity filters placeholders. */
export async function getAllProjects(): Promise<Project[]> {
  "use cache";
  return getProjects();
}

export async function getFeaturedProjects(): Promise<Project[]> {
  "use cache";
  const data = await sanityClient.fetch<RawProject[]>(FEATURED_PROJECTS_QUERY);
  return (data ?? []).map(mapProject);
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  "use cache";
  const data = await sanityClient.fetch<RawProject | null>(PROJECT_BY_SLUG_QUERY, {
    slug,
  });
  if (!data || !data.slug) return null;
  return mapProject(data);
}

export async function getProjectSlugs(): Promise<string[]> {
  "use cache";
  const data = await sanityClient.fetch<string[]>(PROJECT_SLUGS_QUERY);
  return data ?? [];
}

// `urlFor` moved to `src/lib/url.ts` — client-safe pass-through, since every
// image reaching a client component has already been resolved on the server
// by `resolveHero` / the gallery mapper above.
export { urlFor } from "./url";
