import type { Metadata } from "next";
import { getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import ProjectsClient from "./ProjectsClient";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Every Urban Nilam plot, cleared on paper before it's cleared for sale. Browse the catalogue — delivered, selling, and launching.",
  path: "/projects",
});

/** Projects page — server component fetches content, client shell handles tabs. */
export default async function ProjectsPage() {
  const projects = await getProjects();
  return <ProjectsClient initialProjects={projects} />;
}
