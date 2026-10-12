import type {
  SiteSettings,
  Pillar,
  Amenity,
  ConnectivityItem,
  Certification,
  StatItem,
} from "@/types";

/**
 * Decisions (from urban-nilam-content.json + client confirmations, 2026-10-13):
 *   A/B/C/D/F → client-provided values (Coimbatore HQ, 2021, no founder name,
 *               +91 98412 96576, no office phone, NILAM URBAN SPACES LLP,
 *               tagline "Foundation for generations.").
 *   E         → stats placeholders kept until client supplies real numbers.
 *   F         → six cert fields kept so client can populate / drop in Sanity.
 */

export const siteSettings: SiteSettings = {
  siteName: "Urban Nilam",
  tagline: "Foundation for generations.",
  phone: "", // client did not supply office phone — Contact "Call" CTA renders only when set
  whatsapp: "+919841296576",
  email: "nilamurban@gmail.com",
  headOfficeAddress: "Coimbatore, Tamil Nadu",
  marqueeText: "Every plot, cleared for a longer horizon.",
  founderName: "", // client: "no need to write founder name"
  founderQuote: "", // kept empty — client to supply or omit from About
  foundedYear: 2021,
  legalEntity: "NILAM URBAN SPACES LLP",

  offices: [
    {
      name: "Coimbatore HQ",
      city: "Coimbatore",
      coordinates: "N 11.02° · E 76.96°",
      isHQ: true,
    },
    {
      name: "Chennai",
      city: "Chennai",
      coordinates: "N 13.04° · E 80.25°",
      isHQ: false,
    },
  ],

  // Full set kept as CMS placeholder (decision F). Client can hide any that
  // don't apply by setting `displayed: false` once Sanity is live.
  certifications: [
    { mark: "DT", name: "DTCP", subtitle: "APPROVED" },
    { mark: "RE", name: "TN RERA", subtitle: "PER-PROJECT" },
    { mark: "CR", name: "CREDAI", subtitle: "«CONFIRM»" },
    { mark: "IS", name: "ISO 9001", subtitle: "«CONFIRM»" },
    { mark: "IG", name: "IGBC", subtitle: "«CONFIRM»" },
    { mark: "CI", name: "CII", subtitle: "«CONFIRM»" },
  ],

  // Decision E — placeholder stats until client supplies real numbers.
  stats: [
    { tag: "[SINCE 2021]", value: 42, suffix: "+", label: "PROJECTS DELIVERED" },
    { tag: "[ACROSS TN]", value: 3.8, suffix: "M", label: "SQFT DEVELOPED" },
    { tag: "[EST · 2021]", value: 15, suffix: "", label: "YEARS IN PRACTICE" },
    { tag: "[FAMILIES]", value: 2140, suffix: "+", label: "PLOTS HANDED OVER" },
  ],

  social: [],
};

export const pillars: Pillar[] = [
  {
    tag: "[01 · CLEAR TITLE]",
    title: "Every plot verified, every document in the open.",
    body: "Every plot cleared on paper before it's cleared for sale — DTCP approvals, RERA registration, and title diligence you can read yourself.",
    iconKey: "title",
  },
  {
    tag: "[02 · TRANSPARENCY]",
    title: "Transparency, no hidden costs",
    body: "One honest price. No surprises at signing. Every charge — registration, maintenance, corpus — printed on the brochure, said out loud at the site visit.",
    iconKey: "pricing",
  },
  {
    tag: "[03 · VALUE]",
    title: "Value & quality",
    body: "Plots positioned for long-term growth, with amenities built to last — avenue roads, underground utilities, tree cover, and construction that ages well.",
    iconKey: "amenities",
  },
];

export const defaultConnectivity: ConnectivityItem[] = [
  { place: "NH48 highway", distance: "8 min" },
  { place: "International school", distance: "12 min" },
  { place: "City centre", distance: "35 min" },
  { place: "Airport", distance: "55 min" },
  { place: "Nearest hospital", distance: "18 min" },
];

/** 8-amenity default set matching the 8 custom icons in the prototype. */
export const defaultAmenities: Amenity[] = [
  { label: "Gated & secured", subtitle: "24×7 · CCTV", iconKey: "gate" },
  { label: "30 ft avenue roads", subtitle: "BLACKTOPPED", iconKey: "road" },
  { label: "Landscaped park", subtitle: "NATIVE PLANTING", iconKey: "park" },
  { label: "Clubhouse", subtitle: "GYM · LOUNGE", iconKey: "clubhouse" },
  { label: "Overhead water", subtitle: "METRO + BORE", iconKey: "water" },
  { label: "Underground power", subtitle: "NO POLES", iconKey: "power" },
  { label: "Rainwater harvest", subtitle: "PER PLOT", iconKey: "rain" },
  { label: "Play area", subtitle: "CHILDREN", iconKey: "play" },
];

/* ---------- services list (About hero) — client wording ---------- */
export const services: string[] = [
  "Plotted development",
  "Villa communities",
  "Independent homes",
  "Commercial Buildings",
];

/* ---------- fallbacks used by typed exports -------------------------*/
export const siteSettingsCertifications: Certification[] = siteSettings.certifications;
export const siteSettingsStats: StatItem[] = siteSettings.stats;
