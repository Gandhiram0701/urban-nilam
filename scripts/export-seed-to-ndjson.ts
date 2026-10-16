/**
 * Converts src/data/* → NDJSON for `sanity dataset import`.
 *
 * Run via:   cd urban-nilam && npx tsx scripts/export-seed-to-ndjson.ts
 * Output:    scripts/seed.ndjson
 *
 * Shapes documents to match the schemas in sanity-studio/schemas/:
 *   - 6 singletons use predictable _ids equal to the type name (per structure.ts)
 *   - pillar / certification / project documents use predictable _ids too so
 *     cross-references resolve on import
 *   - images are skipped on first import; client uploads via Studio
 *   - Portable Text body already shaped in src/data/projects.ts
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  projects,
  publishedProjects,
} from "../src/data/projects";
import {
  siteSettings,
  pillars,
  services,
} from "../src/data/site-settings";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "seed.ndjson");

type Doc = Record<string, unknown> & { _id: string; _type: string };

const docs: Doc[] = [];
const ref = (_ref: string) => ({ _type: "reference", _ref });

/* --- pillar documents --------------------------------------------------- */
pillars.forEach((p, i) => {
  docs.push({
    _id: `pillar.${p.iconKey}`,
    _type: "pillar",
    tag: p.tag,
    title: p.title,
    body: p.body,
    iconKey: p.iconKey,
    sortOrder: i + 1,
  });
});

/* --- certification documents -------------------------------------------- */
siteSettings.certifications.forEach((c, i) => {
  docs.push({
    _id: `certification.${c.mark}`,
    _type: "certification",
    name: c.name,
    mark: c.mark,
    subtitle: c.subtitle,
    displayed: true,
    sortOrder: i + 1,
  });
});

/* --- project documents -------------------------------------------------- */
projects.forEach((p) => {
  const base: Doc = {
    _id: `project.${p.slug}`,
    _type: "project",
    name: p.name,
    slug: { _type: "slug", current: p.slug },
    sortOrder: p.n,
    location: p.location,
    city: p.city,
    type: p.type || undefined,
    status: p.status || undefined,
    tagline: p.tagline || undefined,
    color: p.color,
    isFeatured: p.isFeatured ?? false,

    landArea: p.landArea || undefined,
    config: p.config || undefined,
    plotCount: p.plotCount || undefined,
    plotSizes: p.plotSizes || undefined,
    roadWidth: p.roadWidth || undefined,
    orientation: p.orientation || undefined,
    totalSqft: p.totalSqft || undefined,
    totalSqftNumber: p.totalSqftNumber,
    soldSqft: p.soldSqft || undefined,

    rera: p.rera || undefined,
    approval: p.approval || undefined,
    coordinates: p.coords || undefined,
    address: p.address || undefined,

    googleMapsUrl: p.mapsLink,
    connectivity:
      p.connectivity && p.connectivity.length > 0
        ? p.connectivity.map((c, i) => ({
            _key: `conn-${i}`,
            _type: "connectivityItem",
            place: c.place,
            distance: c.distance || "«CONFIRM»",
          }))
        : undefined,

    overview: p.overview || undefined,
    pullquote: p.pullquote || undefined,
    body: p.body.length > 0 ? p.body : undefined,

    amenities:
      p.amenities && p.amenities.length > 0
        ? p.amenities.map((a, i) => ({
            _key: `am-${i}`,
            _type: "amenity",
            label: a.label,
            subtitle: a.subtitle,
            iconKey: a.iconKey,
          }))
        : undefined,

    deliveryYear: p.deliveryYear,
    launchTimeline: p.launchTimeline,
  };
  // Clean undefined keys — Sanity will reject them.
  Object.keys(base).forEach((k) => base[k] === undefined && delete base[k]);
  docs.push(base);
});

/* --- siteSettings singleton -------------------------------------------- */
docs.push({
  _id: "siteSettings",
  _type: "siteSettings",
  siteName: siteSettings.siteName,
  tagline: siteSettings.tagline,
  foundedYear: siteSettings.foundedYear,
  founderName: siteSettings.founderName || undefined,
  marqueeText: siteSettings.marqueeText,
  whatsappNumber: siteSettings.whatsapp,
  phoneNumber: siteSettings.phone || undefined,
  email: siteSettings.email,
  enquiryResponseTime: "We reply within one working day.",
  offices: siteSettings.offices.map((o, i) => ({
    _key: `off-${i}`,
    _type: "office",
    name: o.name,
    city: o.city,
    address: o.address,
    coordinates: o.coordinates,
    isHQ: o.isHQ,
  })),
  stats: siteSettings.stats.map((s, i) => ({
    _key: `stat-${i}`,
    _type: "stat",
    tag: s.tag,
    value: s.value,
    suffix: s.suffix,
    label: s.label,
  })),
  certifications: siteSettings.certifications.map((c) =>
    ref(`certification.${c.mark}`)
  ).map((r, i) => ({ ...r, _key: `cref-${i}` })),
  legalEntity: siteSettings.legalEntity,
});

/* --- homePage singleton ----------------------------------------------- */
docs.push({
  _id: "homePage",
  _type: "homePage",
  heroHeadline: "Land,",
  heroSubheadline: "considered.",
  heroDescription:
    "Plotted developments across Coimbatore and Chennai. Every title read, every line drawn — before the first spade turns.",
  heroCtaPrimaryLabel: "View Projects →",
  heroCtaPrimaryRoute: "/projects",
  heroCtaSecondaryLabel: "Enquire on WhatsApp →",
  heroCtaSecondaryRoute: "/contact",
  regionBar: [
    { _key: "rt1", _type: "regionTag", label: "[01] — Chennai" },
    { _key: "rt2", _type: "regionTag", label: "[02] — Coimbatore" },
    { _key: "rt3", _type: "regionTag", label: "[03] — Across TN" },
    { _key: "rt4", _type: "regionTag", label: "N 11.02° · E 76.96°" },
  ],
  pillars: pillars.map((p, i) => ({ ...ref(`pillar.${p.iconKey}`), _key: `pref-${i}` })),
  philosophyEyebrow: "[PHILOSOPHY · 001]",
  philosophyQuote:
    "We treat every plot as a decision — what to clear on paper, what to keep on the land, what a family will build here in twenty years. The right ground is the shortest part of a good home.",
  certHeadline: "Cleared, on paper.",
  certDescription:
    "Every project we sell is DTCP-approved and RERA-registered with clear title. Our practice is a member of the industry bodies that keep the trade honest.",
  certFootnote: "Regulatory memberships & project approvals.",
  chosenHeadline: "A curated slate.",
  chosenProjectRefs: publishedProjects
    .filter((p) => p.isFeatured)
    .map((p, i) => ({ ...ref(`project.${p.slug}`), _key: `cpref-${i}` })),
});

/* --- aboutPage singleton ----------------------------------------------- */
docs.push({
  _id: "aboutPage",
  _type: "aboutPage",
  heroHeadline: "Foundation for generations.",
  establishedLabel: `EST · ${siteSettings.foundedYear} — TAMIL NADU`,
  services: services.map((label, i) => ({
    _key: `svc-${i}`,
    _type: "service",
    label,
    sortOrder: i + 1,
  })),
  storyImageCaption: "— HEAD OFFICE · COIMBATORE «CONFIRM»",
  storyHeadline: "The Urban Nilam story.",
  storyBody: [
    "Urban Nilam began with a simple belief: land should be bought with confidence, not anxiety. Over the years, we have helped more than 250+ families find the ground to build their lives on.",
    "Every plot we offer comes with a clear title and a promise to stay beside you long after registration. Because for us, a sale is not the end of a relationship. It is the beginning of one.",
    'With every new layout, our community of families grows, and so does our ambition. We are building more than layouts. We are building a "foundation for generations".',
  ].map((text, i) => ({
    _key: `sb-${i}`,
    _type: "block",
    style: "normal",
    children: [{ _key: `sbc-${i}`, _type: "span", text, marks: [] }],
    markDefs: [],
  })),
  founderQuote: siteSettings.founderQuote || undefined,
  founderAttribution: siteSettings.founderName || undefined,
  valuesHeadline: "Creating spaces that stand up on paper.",
  valuesDescription:
    "Three commitments, printed on every brochure. Said out loud at every site visit. The reason buyers come back, and send their friends.",
  valuesPillars: pillars.map((p, i) => ({ ...ref(`pillar.${p.iconKey}`), _key: `vp-${i}` })),
  regionalPresence: [
    {
      _key: "reg-cbe",
      _type: "region",
      city: "Coimbatore",
      coordinates: "N 11.02° · E 76.96°",
      description:
        "Head office. Plotted developments across the Mettupalayam, Thudiyalur and Narasimhanaickenpalayam corridors.",
    },
    {
      _key: "reg-maa",
      _type: "region",
      city: "Chennai",
      coordinates: "N 13.04° · E 80.25°",
      description:
        "Villas, plotted and select commercial projects along the ECR, Avadi and Guindy belts.",
    },
    {
      _key: "reg-tn",
      _type: "region",
      city: "Across TN",
      subtitleTag: "— UPCOMING",
      description:
        "Reach-out projects brewing — the next pins on the map.",
    },
  ],
  closingHeadline: "Homes begin with the right ground.",
  closingCtaPrimaryLabel: "WhatsApp us →",
  closingCtaSecondaryLabel: "Enquire →",
});

/* --- contactPage singleton -------------------------------------------- */
docs.push({
  _id: "contactPage",
  _type: "contactPage",
  headline: "The quickest way is to WhatsApp us.",
  formProjectTypes: [
    "Plotted development",
    "Independent home / villa",
    "Commercial",
    "A specific project",
  ],
  formSubmitLabel: "Send enquiry →",
  formFootnote: "We reply within one working day.",
});

/* --- projectsPage singleton ------------------------------------------- */
docs.push({
  _id: "projectsPage",
  _type: "projectsPage",
  headline: "Drive the catalogue.",
  description:
    "Scroll to travel the road — each stop opens into a full writeup.",
  completedSectionTitle: "Handed over.",
  ongoingSectionTitle: "Live inventory.",
  plannedSectionTitle: "Coming to the ground.",
  plannedCtaCopy: "Register interest — WhatsApp us first",
  moreProjectsCopy: "More sites under diligence. The road stretches forward.",
});

/* --- footer singleton ------------------------------------------------- */
docs.push({
  _id: "footer",
  _type: "footer",
  tagline: siteSettings.tagline,
  locationLine: "Coimbatore · Chennai · Tamil Nadu.",
  copyrightEntity: siteSettings.legalEntity,
  copyrightYear: 2026,
  madeInLabel: `MADE IN ${(
    siteSettings.offices.find((o) => o.isHQ)?.city ?? "COIMBATORE"
  ).toUpperCase()} · ${
    siteSettings.offices.find((o) => o.isHQ)?.coordinates ?? "N 11.02° · E 76.96°"
  }`,
  legalLinks: [
    { _key: "ll1", _type: "legalLink", label: "RERA · Per project", url: "#" },
    { _key: "ll2", _type: "legalLink", label: "DTCP approved", url: "#" },
    { _key: "ll3", _type: "legalLink", label: "Privacy · Terms", url: "/privacy" },
  ],
});

/* --- write out ------------------------------------------------------- */
mkdirSync(dirname(OUT), { recursive: true });
const ndjson = docs.map((d) => JSON.stringify(d)).join("\n") + "\n";
writeFileSync(OUT, ndjson, "utf8");
console.log(`✓ Wrote ${docs.length} documents → ${OUT}`);
