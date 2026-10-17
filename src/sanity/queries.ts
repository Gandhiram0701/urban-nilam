/**
 * GROQ queries. Fields are explicitly selected (no `...`) so adding fields in
 * Studio doesn't ship them to the public site until we opt in here.
 */

export const SITE_SETTINGS_QUERY = /* groq */ `
*[_type == "siteSettings"][0] {
  siteName,
  tagline,
  foundedYear,
  founderName,
  marqueeText,
  whatsappNumber,
  phoneNumber,
  email,
  enquiryResponseTime,
  legalEntity,
  offices[]{
    name, city, address, coordinates, isHQ
  },
  stats[]{
    tag, value, suffix, label
  },
  "certifications": certifications[]->{
    mark, name, subtitle, "displayed": coalesce(displayed, true)
  }
}
`;

export const PILLARS_QUERY = /* groq */ `
*[_type == "pillar"] | order(sortOrder asc) {
  tag, title, body, iconKey
}
`;

/**
 * Projects: strip null required fields on query so we don't ship empty
 * placeholder docs (projects 10-12 which have only name + slug + sortOrder).
 */
export const ALL_PROJECTS_QUERY = /* groq */ `
*[_type == "project" && defined(status) && defined(location)] | order(sortOrder asc) {
  "slug": slug.current,
  "n": sortOrder,
  name,
  location,
  city,
  type,
  status,
  color,
  heroImage,
  tagline,
  landArea,
  config,
  "approval": approval,
  rera,
  "coords": coordinates,
  address,
  "overview": overview,
  "planCopy": planDescription,
  plotCount,
  plotSizes,
  roadWidth,
  orientation,
  totalSqft,
  totalSqftNumber,
  soldSqft,
  pullquote,
  body,
  "mapsLink": googleMapsUrl,
  isFeatured,
  deliveryYear,
  launchTimeline,
  connectivity[]{ place, distance },
  amenities[]{ label, subtitle, iconKey },
  galleryImages[]{ image, label }
}
`;

export const FEATURED_PROJECTS_QUERY = /* groq */ `
*[_type == "project" && defined(status) && isFeatured == true] | order(sortOrder asc) {
  "slug": slug.current,
  "n": sortOrder,
  name,
  location,
  city,
  type,
  status,
  color,
  heroImage,
  tagline,
  landArea,
  overview,
  isFeatured
}
`;

export const PROJECT_BY_SLUG_QUERY = /* groq */ `
*[_type == "project" && slug.current == $slug][0] {
  "slug": slug.current,
  "n": sortOrder,
  name,
  location,
  city,
  type,
  status,
  color,
  heroImage,
  tagline,
  landArea,
  config,
  "approval": approval,
  rera,
  "coords": coordinates,
  address,
  "overview": overview,
  "planCopy": planDescription,
  plotCount,
  plotSizes,
  roadWidth,
  orientation,
  totalSqft,
  totalSqftNumber,
  soldSqft,
  pullquote,
  body,
  "mapsLink": googleMapsUrl,
  isFeatured,
  deliveryYear,
  launchTimeline,
  connectivity[]{ place, distance },
  amenities[]{ label, subtitle, iconKey },
  galleryImages[]{ image, label }
}
`;

/** Only slugs of projects with full required fields — feeds generateStaticParams. */
export const PROJECT_SLUGS_QUERY = /* groq */ `
*[_type == "project" && defined(status) && defined(slug.current)].slug.current
`;
