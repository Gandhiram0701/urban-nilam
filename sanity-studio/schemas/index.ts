import { blockContent } from "./objects/blockContent";
import { office } from "./objects/office";
import { socialLink } from "./objects/socialLink";
import { navItem } from "./objects/navItem";
import { regionTag } from "./objects/regionTag";
import { stat } from "./objects/stat";
import { galleryImage } from "./objects/galleryImage";
import { connectivityItem } from "./objects/connectivityItem";
import { amenity } from "./objects/amenity";
import { service } from "./objects/service";
import { region } from "./objects/region";
import { legalLink } from "./objects/legalLink";
import { extractedPlot } from "./objects/extractedPlot";
import { extractedBlock } from "./objects/extractedBlock";
import { extractedPath } from "./objects/extractedPath";
import { extractedPolygon } from "./objects/extractedPolygon";
import { plotOverride } from "./objects/plotOverride";
import { plotLayout } from "./objects/plotLayout";

import { siteSettings } from "./documents/siteSettings";
import { homePage } from "./documents/homePage";
import { aboutPage } from "./documents/aboutPage";
import { contactPage } from "./documents/contactPage";
import { projectsPage } from "./documents/projectsPage";
import { footer } from "./documents/footer";
import { project } from "./documents/project";
import { teamMember } from "./documents/teamMember";
import { certification } from "./documents/certification";
import { pillar } from "./documents/pillar";

export const schemaTypes = [
  // objects
  blockContent,
  office,
  socialLink,
  navItem,
  regionTag,
  stat,
  galleryImage,
  connectivityItem,
  amenity,
  service,
  region,
  legalLink,
  extractedPlot,
  extractedBlock,
  extractedPath,
  extractedPolygon,
  plotOverride,
  plotLayout,
  // documents
  siteSettings,
  homePage,
  aboutPage,
  contactPage,
  projectsPage,
  footer,
  project,
  teamMember,
  certification,
  pillar,
];
