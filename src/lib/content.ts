/**
 * Content access layer — the single swap point between local seed data and
 * Sanity. Pages and components MUST import from here, never directly from
 * `@/data/*`. When Sanity goes live, only this file changes.
 *
 * Rule of thumb for Wave 2 agents:
 *   - Need site-wide values?   await getSiteSettings()
 *   - Need the project list?   await getProjects()  / await getFeaturedProjects()
 *   - Need one project?        await getProjectBySlug(slug)
 *   - Need an image URL?       urlFor(project.img) or urlFor(image)
 *   - generateStaticParams()?  await getProjectSlugs()
 *
 * All functions are async even though the current implementation is sync —
 * callers already wire `await` so the Sanity swap is a no-op at the call site.
 */

import {
  projects as seedProjects,
  publishedProjects as seedPublished,
  featuredProjects as seedFeatured,
} from "@/data/projects";
import {
  siteSettings as seedSettings,
  pillars as seedPillars,
  defaultAmenities as seedDefaultAmenities,
  defaultConnectivity as seedDefaultConnectivity,
  services as seedServices,
} from "@/data/site-settings";
import type {
  Project,
  SiteSettings,
  Pillar,
  Amenity,
  ConnectivityItem,
} from "@/types";

/* ------------------------------------------------------------------
 * Site-wide
 * -----------------------------------------------------------------*/

export async function getSiteSettings(): Promise<SiteSettings> {
  return seedSettings;
}

export async function getPillars(): Promise<Pillar[]> {
  return seedPillars;
}

export async function getServices(): Promise<string[]> {
  return seedServices;
}

export async function getDefaultAmenities(): Promise<Amenity[]> {
  return seedDefaultAmenities;
}

export async function getDefaultConnectivity(): Promise<ConnectivityItem[]> {
  return seedDefaultConnectivity;
}

/* ------------------------------------------------------------------
 * Projects
 * -----------------------------------------------------------------*/

/** Every project — published + placeholder. Used by Sanity sync, NOT by pages. */
export async function getAllProjects(): Promise<Project[]> {
  return seedProjects;
}

/** Only projects visible on the public site. */
export async function getProjects(): Promise<Project[]> {
  return seedPublished;
}

/** Six featured projects (Home carousel + chosen grid). */
export async function getFeaturedProjects(): Promise<Project[]> {
  return seedFeatured;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return seedPublished.find((p) => p.slug === slug) ?? null;
}

/** For generateStaticParams — never includes placeholder slots. */
export async function getProjectSlugs(): Promise<string[]> {
  return seedPublished.map((p) => p.slug);
}

/* ------------------------------------------------------------------
 * Image URL resolver
 *
 * Today: images are plain string URLs (Unsplash placeholders in seed data).
 *   urlFor(str) → str (pass-through).
 * Tomorrow (Sanity live): images become reference objects with asset IDs.
 *   urlFor(ref) → imageUrlBuilder(client).image(ref).width(1600).url()
 *
 * Keep the signature flexible so callers never change.
 * -----------------------------------------------------------------*/

type ImageInput = string | { asset?: { _ref?: string; url?: string } } | null | undefined;

export function urlFor(image: ImageInput, _width?: number): string {
  if (!image) return "";
  if (typeof image === "string") return image;
  // Future: use @sanity/image-url's builder here.
  // For now, best-effort fallback for already-resolved asset URLs.
  if ("asset" in image && image.asset?.url) return image.asset.url;
  return "";
}
