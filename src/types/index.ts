/**
 * Urban Nilam — shared types.
 *
 * These mirror the Sanity schema in sanity-fields.md:
 *   - `body` is Portable Text (array of blocks); use any-shape here and
 *     render through @portabletext/react once Sanity is wired in.
 *   - `color` falls back to a palette-derived dark hex when the client
 *     has not supplied one.
 */

export type ProjectType =
  | "Plotted"
  | "Villas"
  | "Gated community"
  | "Commercial";

export type ProjectStatus =
  | "Selling"
  | "Launching"
  | "Delivered"
  | "Sold out"
  | "Upcoming";

export type StatusGroup = "Completed" | "Ongoing" | "Planned";

export interface PortableTextBlock {
  _key?: string;
  _type: string;
  children?: Array<{ _key?: string; _type: string; text?: string; marks?: string[] }>;
  markDefs?: unknown[];
  style?: string;
  listItem?: string;
  level?: number;
}

export interface ConnectivityItem {
  place: string;
  distance: string;
}

export interface Amenity {
  label: string;
  subtitle?: string;
  iconKey: string; // "gate" | "road" | "park" | "clubhouse" | "water" | "power" | "rain" | "play" | string
}

export interface GalleryImage {
  src: string;
  label?: string;
  alt?: string;
}

export interface Project {
  slug: string;
  n: number;
  name: string;
  location: string;
  city: string;
  type: ProjectType | "";
  status: ProjectStatus | "";
  color: string;
  img: string;
  tagline: string;
  landArea: string;
  config: string;
  approval: string;
  rera: string;
  coords: string;
  address: string;
  overview: string;
  planCopy?: string;
  plotCount: string;
  plotSizes: string;
  roadWidth: string;
  orientation: string;
  totalSqft: string;
  totalSqftNumber?: number;
  soldSqft: number;
  pullquote: string;
  /** Portable Text in production; seeded as PT blocks derived from client overview. */
  body: PortableTextBlock[];
  mapsLink?: string;
  isFeatured?: boolean;
  isPlaceholder?: boolean;
  deliveryYear?: string;
  launchTimeline?: string;
  connectivity?: ConnectivityItem[];
  amenities?: Amenity[];
  galleryImages?: GalleryImage[];
}

export interface Office {
  name: string;
  city: string;
  address?: string;
  coordinates?: string;
  isHQ: boolean;
}

export interface Certification {
  mark: string;
  name: string;
  subtitle: string;
}

export interface StatItem {
  tag: string;
  value: number;
  suffix: string;
  label: string;
}

export interface SocialLink {
  platform: string;
  url: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email?: string;
  headOfficeAddress: string;
  marqueeText: string;
  founderName: string;
  founderQuote: string;
  foundedYear: number;
  legalEntity: string;
  offices: Office[];
  certifications: Certification[];
  stats: StatItem[];
  social: SocialLink[];
}

export interface Pillar {
  tag: string;
  title: string;
  body: string;
  iconKey: "title" | "pricing" | "amenities";
}

export interface TeamMember {
  name: string;
  role: string;
  initials: string;
  isFounder: boolean;
}

/* ---------- helpers ---------- */

export function getStatusGroup(status: ProjectStatus | ""): StatusGroup | null {
  if (status === "Delivered" || status === "Sold out") return "Completed";
  if (status === "Selling") return "Ongoing";
  if (status === "Launching" || status === "Upcoming") return "Planned";
  return null;
}

/** Split a multi-paragraph string into Portable Text blocks. */
export function paragraphsToPortableText(text: string): PortableTextBlock[] {
  if (!text) return [];
  return text
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p, i) => ({
      _key: `b${i}`,
      _type: "block",
      style: "normal",
      children: [{ _key: `s${i}`, _type: "span", text: p, marks: [] }],
      markDefs: [],
    }));
}
