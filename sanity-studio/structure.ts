import type { StructureResolver } from "sanity/structure";

/** Six singletons surfaced as single-document items. */
const SINGLETONS = [
  { type: "siteSettings", title: "Site Settings" },
  { type: "homePage", title: "Home Page" },
  { type: "aboutPage", title: "About Page" },
  { type: "contactPage", title: "Contact Page" },
  { type: "projectsPage", title: "Projects Page" },
  { type: "footer", title: "Footer" },
] as const;

export const deskStructure: StructureResolver = (S) =>
  S.list()
    .title("Urban Nilam")
    .items([
      // Singletons — one document each, document ID equals the type name.
      ...SINGLETONS.map((s) =>
        S.listItem()
          .title(s.title)
          .id(s.type)
          .child(S.document().schemaType(s.type).documentId(s.type))
      ),
      S.divider(),
      // Collections
      S.documentTypeListItem("project").title("Projects"),
      S.documentTypeListItem("teamMember").title("Team Members"),
      S.documentTypeListItem("certification").title("Certifications"),
      S.documentTypeListItem("pillar").title("Pillars"),
    ]);
