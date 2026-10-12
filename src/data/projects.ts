import { paragraphsToPortableText, type Project } from "@/types";

/**
 * Seed data derived from `urban-nilam-content.json` supplied by the client
 * on 2026-10-08. 9 real projects + 3 empty placeholder slots (10/11/12) kept
 * as `isPlaceholder: true` so Sanity can expose them for client fill (decision G).
 *
 * Field mapping notes:
 *   - projectName → name (title-cased for display)
 *   - projectType → type (empty where client left blank)
 *   - currentStatus → status
 *   - overview → body (as Portable Text) + overview (shorter one-liner derived)
 *   - color — client did not supply; using palette-derived dark tones in rotation
 *   - img — Unsplash placeholder cycled from a short pool, replaced by Sanity
 *           heroImage once uploaded
 *   - connectivity — mapped from nearbyLandmarks[] (no distance string in source,
 *                    so distance is left blank and will be filled in Sanity)
 *   - galleryImages — all empty; client has not uploaded photos yet
 */

const PLACEHOLDER_HEROES = [
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1472224371017-08207f84aaae?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1448630360428-65456885c650?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1465379944081-7f47de8d74ac?auto=format&fit=crop&w=2000&q=80",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=80",
];

// Dark card tones (palette-derived, design.md §2) rotated across projects.
const COLORS = [
  "#2d2a24",
  "#332e26",
  "#3a332a",
  "#252220",
  "#38312a",
  "#2f2a24",
];

function titleCase(s: string): string {
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
}

function amenitiesFrom(labels: string[]) {
  const map: Record<string, string> = {
    "gated & secured": "gate",
    "30ft avenue roads": "road",
    "landscaped park": "park",
    "play area": "play",
    "clubhouse": "clubhouse",
    "overhead water tank": "water",
    "underground power": "power",
    "rainwater harvest": "rain",
    "3 phase eb line": "power",
    "3 phase eb connection": "power",
    "solar street lights": "power",
    "drinking water connection": "water",
    "water and drainage connection": "water",
    "drainage": "water",
    "drainage and water connection": "water",
    "33 feet tar road": "road",
    "drainage and water connections": "water",
  };
  return labels.map((label) => ({
    label,
    subtitle: "",
    iconKey: map[label.toLowerCase().trim()] ?? "gate",
  }));
}

function connectivityFrom(items: string[]) {
  return items.map((raw) => {
    const m = raw.match(/^(\d+\s*(?:minutes|mins?|km|m))\s+(?:from|to)\s+(.+)$/i);
    if (m) return { place: m[2].trim(), distance: m[1].trim() };
    const m2 = raw.match(/^opposite to\s+(.+)$/i);
    if (m2) return { place: m2[1].trim(), distance: "Opposite" };
    return { place: raw, distance: "" };
  });
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/* --------------- raw client content --------------- */

interface RawProject {
  id: string;
  projectName: string;
  location: string;
  city: string;
  projectType: string;
  currentStatus: string;
  sortOrder: number;
  nearbyLandmarks?: string[];
  amenities?: string[];
  tagline?: string;
  landArea?: string;
  configuration?: string;
  totalSellableSqft?: string;
  totalSqft?: string;
  sqftSold?: string;
  unitCount?: string;
  approvalBodies?: string;
  reraNumber?: string;
  fullAddress?: string;
  mapsLink?: string;
  deliveryYear?: string;
  overview?: string;
  plotSize?: string;
  coordinates?: string;
}

const raw: RawProject[] = [
  {
    id: "project-1",
    projectName: "PARK REGAL",
    location: "NGGO COLONY, SENGALIPALYAM",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Sold out",
    sortOrder: 1,
    nearbyLandmarks: [
      "15 minutes from KGiSL IT Park",
      "10 minutes from Thudilayur Railway Station",
      "5 minutes from Sri Ramakrishna Engineering College",
      "2 minutes from Sengalipallyam bus stop",
    ],
    amenities: [
      "Gated & secured",
      "Landscaped park",
      "Play area",
      "Solar street lights",
      "Drinking water connection",
      "3 phase EB line",
      "33 feet Tar Road",
    ],
    tagline: "Greatest connectivity to the best parts of the city.",
    landArea: "2.38 acres",
    totalSellableSqft: "78000",
    sqftSold: "78000",
    unitCount: "43",
    approvalBodies: "DTCP & RERA APPROVED",
    reraNumber: "TNRERA/PLI/5504/2024",
    fullAddress:
      "Park Regal, bus stop, Thudiyalur Road, near Sengalipalayam, Sengalipalayam, Kurudampalayam, Tamil Nadu 641022",
    mapsLink: "https://maps.app.goo.gl/SkXphteFefkvHycS6",
    deliveryYear: "2024",
    overview:
      "Park Regal by Urban Nilam is a thoughtfully planned residential plotted layout in NGGO Colony, one of Coimbatore's well-settled and sought-after residential neighbourhoods.\n\nThe location is the project's strongest advantage. NGGO Colony sits close to Mettupalayam Road and the Thudiyalur corridor, giving easy connectivity to the city centre, the IT and industrial belts, and the highway routes toward Mettupalayam and the Nilgiris. Reputed schools, colleges, hospitals, bus services, shopping and daily-need stores are all within a short drive",
    plotSize: "650sqft to 1500sqft",
  },
  {
    id: "project-2",
    projectName: "PARK WESTHILL",
    location: "Narasimhanaickenpalayam, Coimbatore",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Selling",
    sortOrder: 2,
    nearbyLandmarks: [
      "5 minutes from Coimbatore Mettupalyam main road",
      "7 minutes from Narasimhanaickenpalyam bus stop",
      "8 minutes to D mart",
      "25 minutes to Chil SEZ IT Park",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Play area",
      "Drainage",
      "3 phase EB connection",
      "Solar Street lights",
    ],
    tagline:
      'A perfect blend of "hills" and "urban" that offers quiet, green surroundings with easy access to city infrastructure.',
    landArea: "1.52 acres",
    totalSellableSqft: "43000",
    sqftSold: "33000",
    unitCount: "27",
    plotSize: "650sqft to 2000sqft",
    reraNumber: "TNRERA/11/LO.0227/2026",
    approvalBodies: "DTCP & RERA APPROVED",
    fullAddress: "Poochiyur, Narasimhanaickenpalayam, Tamil Nadu 641031",
    mapsLink: "https://maps.app.goo.gl/6bqe2EypMi7CNBDQ7",
    overview:
      "Park WestHill brings together the best of location, landscape and value in one thoughtfully planned plotted development in Coimbatore. Set close to the upcoming Western Bypass Phase 2 and the Mettupalayam–Coimbatore Main Road, the project enjoys excellent connectivity while opening up a world of possibilities for future growth. With breathtaking views of the Hills as its backdrop, Park WestHill offers you the rare opportunity to own a plot where everyday living comes with a view—and where strategic location adds long-term value to your investment.\n\nDesigned for families, first-time land buyers and smart investors, Park WestHill combines affordable plots with essential modern amenities and a well-planned community environment. As Coimbatore continues to expand towards its western and northern corridors, this location is positioned to benefit from improving infrastructure, connectivity and urban growth. Whether you envision building your dream home or securing a promising asset for tomorrow, Park WestHill is where, nature meets connectivity, and affordability meets opportunity.",
  },
  {
    id: "project-3",
    projectName: "PARK CENTRAL",
    location: "Chinnavedampatti, Coimbatore",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Launching",
    sortOrder: 3,
    nearbyLandmarks: [
      "12 minutes from Chil SEZ IT Park",
      "3 minutes from Coimbatore Public School",
      "4 minutes from Sri RamaKrishna Engineering College",
      "11 minutes from Kumaraguru College Athipalyam",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Solar Street Lights",
      "Drainage and water connection",
    ],
    landArea: "1.42 acres",
    totalSellableSqft: "39000",
    unitCount: "30",
    plotSize: "600-1500sqft",
    mapsLink: "https://maps.app.goo.gl/1mPsHgs3M4BzmRrx8",
    overview:
      "Park Central is a thoughtfully planned plotted development in Chinnavedampatti, Coimbatore, placed in one of the city's rapidly evolving residential corridors. With excellent connectivity to the city's key neighbourhoods, educational institutions, workplaces and everyday conveniences, the project brings together the advantages of an established location with the potential of a growing neighbourhood. It is a place where you can secure your own piece of Coimbatore today and build a home that grows with your future.\n\nA central address, a well-connected neighbourhood and a future-ready investment — Park Central is where your next chapter begins.",
    fullAddress: "Main road, Fathima Nagar, Idigarai, Coimbatore, Tamil Nadu 641035",
    reraNumber: "",
    approvalBodies: "DTCP & RERA APPROVED",
  },
  {
    id: "project-4",
    projectName: "PARK TRINITY",
    location: "Vattamalaipalayam, Idigarai, Coimbatore",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Delivered",
    sortOrder: 4,
    nearbyLandmarks: [
      "Opposite to Sri Ramakrishna Engineering College",
      "10 minutes from Coimbatore Public School",
      "15 minutes from Chil SEZ IT Park",
      "12 minutes to Thudliyur main road",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Solar Street Lights",
      "Drainage and water connection",
      "3 phase EB connection",
    ],
    landArea: "1.06 acres",
    totalSellableSqft: "32180",
    unitCount: "18",
    sqftSold: "11000",
    reraNumber: "TNRERA/11/LO/1165/2026",
    approvalBodies: "DTCP & RERA APPROVED",
    fullAddress: "Vattamalaipalayam N.G, G.O. Colony, Post, Idigarai, Tamil Nadu 641022",
    mapsLink: "https://maps.app.goo.gl/SXJgqu1egBP5WSt17",
    overview:
      "Designed for those who believe that the right piece of land is the foundation for a better future, Park Trinity offers you the freedom to create a home that is truly your own.\n\nPark Trinity is a thoughtfully planned residential plotted development in the rapidly emerging northern corridor of Coimbatore. Located in the Vattamalaipalayam–Idigarai region, close to Thudiyalur and Sarvanampatti, opposite the renowned Ramakrishna Engineering College, the project enjoys a strategic location that brings together connectivity, convenience and the promise of long-term growth. With educational institutions, essential amenities and key city routes within easy reach, Park Trinity offers the advantage of being connected to the city while enjoying the calm and spacious character of a developing residential neighbourhood.",
  },
  {
    id: "project-5",
    projectName: "PARK EMERALD",
    location: "Narasimhanaickenpalayam, Coimbatore",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Sold out",
    sortOrder: 5,
    nearbyLandmarks: [
      "2 minutes to Coimbatore Mettupalyam main road",
      "3 minutes to D mart",
      "Opposite to Emerald Ground",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Play area",
      "3 Phase EB Connection",
      "Water and Drainage connection",
      "Solar Street Lights",
    ],
    landArea: "1.48 acres",
    totalSellableSqft: "46500",
    sqftSold: "46500",
    unitCount: "15",
    plotSize: "600-2100sqft",
    reraNumber: "TN/11/LAYOUT/1573/2025",
    approvalBodies: "DTCP & RERA APPROVED",
    mapsLink: "https://maps.app.goo.gl/aPVsABK3iiRp8t9X8",
    overview:
      "A Precious Address in North Coimbatore\n\nPark Emerald is a thoughtfully planned residential plotted development in Narasimhanaickenpalayam, North Coimbatore, created for those looking to own land in a well-established and increasingly sought-after residential corridor. The project is situated in the K. Vadamadurai–Narasimhanaickenpalayam belt, with convenient access to the Mettupalayam Road corridor and the surrounding residential neighbourhoods. Unlike locations that are still waiting for a community to develop around them, this part of Coimbatore already has established homes, schools, everyday conveniences and multiple residential developments, making it a practical location for both building a home and holding land as a long-term asset.",
  },
  {
    id: "project-6",
    projectName: "PARK URBAN NEST",
    location: "Narasimhanaickenpalayam, Coimbatore",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Delivered",
    sortOrder: 6,
    nearbyLandmarks: [
      "Opposite to ideal school narasimhanaickenpalayam",
      "15 minutes from Thudliyur railway station",
      "5 minutes from Coimbatore Mettupalyam main road",
      "6 minutes from Narasimhanaickenpalayam Bus Stop",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Play area",
      "3 Phase EB Line",
      "Water and Drainage connection",
    ],
    landArea: "3.3 acres",
    totalSqft: "100100",
    sqftSold: "75800",
    unitCount: "68",
    plotSize: "600-2100sqft",
    reraNumber: "TN/11/LAYOUT/4010/2024",
    approvalBodies: "DTCP & RERA APPROVED",
    fullAddress:
      "Ideal School Rd, near Bagavan gardens, next to Ramasamy Nagar, Ram Nagar, Narasimhanaickenpalayam, Coimbatore, Tamil Nadu 641031",
    mapsLink: "https://maps.app.goo.gl/KXLwv1KubLoGUVTz5",
    overview:
      "Park Urban Nest is a thoughtfully planned residential plotted community in Narasimhanaickenpalayam, Coimbatore, created for those who want to build more than just a house—they want to create a place they can truly call home. Set in a well-connected and steadily developing neighbourhood.\n\nThe project is designed around the essentials that matter when buying a plot — clear planning, usable internal roads, infrastructure and a residential environment. Rather than being an isolated piece of land, Park Urban Nest is envisioned as a community where individual plots come together to create a well-organised neighbourhood.",
  },
  {
    id: "project-7",
    projectName: "PARK CENTRAL ONE",
    location: "Paruthippattu, Avadi",
    city: "Chennai",
    projectType: "Plotted",
    currentStatus: "Launching",
    sortOrder: 7,
    nearbyLandmarks: [
      "1 minutes from Avadi SRO",
      "2 minutes from Paruthippattu main road",
      "5 minutes from Jayachandran Textile",
      "10 minutes from D mart",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Clubhouse",
      "Drainage and Water Connections",
      "3 Phase EB connection",
      "Solar Street Lights",
    ],
    landArea: "64 cents",
    totalSellableSqft: "16000",
    unitCount: "14",
    plotSize: "600-1200sqft",
    mapsLink: "https://maps.app.goo.gl/J8vgvzf4f91Xbx3A9",
    fullAddress: "No.26, Paruthippattu, Avadi, Tamil Nadu 600071",
    overview:
      "The project is designed around a simple idea: make quality land ownership accessible in a location that makes practical sense. Central One offers well-planned residential plots within an organised layout, giving buyers the flexibility to construct a home suited to their own lifestyle or hold the property as a long-term asset.\n\nPark Central One is a thoughtfully planned residential plotted development in Paruthippattu, Avadi, positioned in a location that brings together connectivity, established neighbourhoods and everyday convenience.",
    approvalBodies: "CMDA & RERA APPROVED",
  },
  {
    id: "project-8",
    projectName: "PARK ANNUR — SUPREME DIAMOND CITY PHASE I",
    location: "Annur, Mettupalayam",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Delivered",
    sortOrder: 8,
    nearbyLandmarks: [
      "5 minutes from Subway Prozone mall",
      "6 minutes from Nava Bharath National School",
      "2 minutes from Annur Mettupalayam Post Office",
      "12 minutes from Annur Avinashi main road",
      "10 minutes from Annur Sub Registrar Office",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Clubhouse",
      "Overhead water tank",
      "Underground power",
      "Rainwater harvest",
      "Play area",
    ],
    landArea: "14 acres",
    totalSellableSqft: "136000",
    sqftSold: "88000",
    unitCount: "85",
    plotSize: "600-2100sqft",
    approvalBodies: "DTCP & RERA APPROVED",
    fullAddress: "Annur, Mettupalayam, Tamil Nadu 641653",
    mapsLink: "https://maps.app.goo.gl/EqqJUwu7wLXSPZGt6",
    overview:
      "Where Connectivity Meets the Next Chapter of Annur\n\nSupreme Diamond City is a thoughtfully planned residential plotted development positioned along the Coimbatore–Sathy Road corridor near Pattarai, Annur, giving it a strategic address within one of the region's steadily developing residential and commercial belts. With Annur town located just a few kilometres away and convenient access towards Avinashi, Coimbatore and the surrounding industrial and employment centres, the project offers the practical advantage of being connected to key destinations while retaining the spacious character of a developing suburban location.",
  },
  {
    id: "project-9",
    projectName: "PARK MEADOWS",
    location: "Chinnavedampatti, Coimbatore",
    city: "Coimbatore",
    projectType: "Plotted",
    currentStatus: "Launching",
    sortOrder: 9,
    nearbyLandmarks: [
      "2 minutes from Sri Ramakrishna Engineering College",
      "17 minutes from Chil SEZ IT Park",
      "10 minutes from Thudliyur main road",
      "12 minutes from Coimbator Public School",
    ],
    amenities: [
      "Gated & secured",
      "30ft avenue roads",
      "Landscaped park",
      "Clubhouse",
      "Water and Drainage connection",
      "Solar Street Lights",
    ],
    landArea: "3.5 acres",
    totalSellableSqft: "98000",
    approvalBodies: "DTCP & RERA APPROVED",
    fullAddress: "Vattamalaipalayam N.G, G.O. Colony, Post, Idigarai, Tamil Nadu 641022",
    overview:
      "Park Meadows is a thoughtfully planned residential plotted development located near Thudiyalur, Coimbatore, spread across 3.5 acres with 60 premium residential plots. Designed for families looking to build their dream home and investors seeking a promising property opportunity, Park Meadows offers a peaceful residential environment combined with convenient connectivity to the city's important destinations.",
    mapsLink: "https://maps.app.goo.gl/8YN9PvmFj8d75ZLJ7",
    unitCount: "60",
  },
];

/** Transform raw client content → canonical Project[]. */
function fromRaw(r: RawProject, idx: number): Project {
  const name = titleCase(r.projectName);
  const totalSqftDisplay =
    r.totalSqft?.replace(/[^\d]/g, "") ||
    r.totalSellableSqft?.replace(/[^\d]/g, "") ||
    "";
  const totalSqftNumber = totalSqftDisplay ? parseInt(totalSqftDisplay, 10) : undefined;
  return {
    slug: slugify(r.projectName),
    n: r.sortOrder,
    name,
    location: r.location,
    city: r.city,
    type: (r.projectType || "") as Project["type"],
    status: (r.currentStatus || "") as Project["status"],
    color: COLORS[idx % COLORS.length],
    img: PLACEHOLDER_HEROES[idx % PLACEHOLDER_HEROES.length],
    tagline: r.tagline || "",
    landArea: r.landArea || "",
    config: r.configuration || "",
    approval: r.approvalBodies || "",
    rera: r.reraNumber || "",
    coords: r.coordinates || "",
    address: r.fullAddress || "",
    overview: r.overview?.split(/\n\s*\n/)[0] || "",
    planCopy: "",
    plotCount: r.unitCount || "",
    plotSizes: r.plotSize || "",
    roadWidth: "",
    orientation: "",
    totalSqft: totalSqftNumber ? totalSqftNumber.toLocaleString("en-IN") : "",
    totalSqftNumber,
    soldSqft: r.sqftSold ? parseInt(r.sqftSold.replace(/[^\d]/g, ""), 10) : 0,
    pullquote: "",
    body: paragraphsToPortableText(r.overview || ""),
    mapsLink: r.mapsLink,
    isFeatured: r.sortOrder <= 6,
    deliveryYear: r.deliveryYear,
    launchTimeline: undefined,
    connectivity: r.nearbyLandmarks ? connectivityFrom(r.nearbyLandmarks) : [],
    amenities: r.amenities ? amenitiesFrom(r.amenities) : [],
    galleryImages: [],
  };
}

/* --------------- empty placeholder slots (projects 10–12, decision G) --------------- */

function emptySlot(n: number): Project {
  return {
    slug: `project-${n}-draft`,
    n,
    name: `Project ${n} — «CONFIRM»`,
    location: "",
    city: "",
    type: "",
    status: "",
    color: COLORS[(n - 1) % COLORS.length],
    img: PLACEHOLDER_HEROES[(n - 1) % PLACEHOLDER_HEROES.length],
    tagline: "",
    landArea: "",
    config: "",
    approval: "",
    rera: "",
    coords: "",
    address: "",
    overview: "",
    plotCount: "",
    plotSizes: "",
    roadWidth: "",
    orientation: "",
    totalSqft: "",
    soldSqft: 0,
    pullquote: "",
    body: [],
    isPlaceholder: true,
    connectivity: [],
    amenities: [],
    galleryImages: [],
  };
}

export const projects: Project[] = [
  ...raw.map(fromRaw),
  emptySlot(10),
  emptySlot(11),
  emptySlot(12),
];

/** Only projects visible on the public site (hides empty placeholder slots). */
export const publishedProjects: Project[] = projects.filter((p) => !p.isPlaceholder);

export const featuredProjects: Project[] = publishedProjects.filter((p) => p.isFeatured);
