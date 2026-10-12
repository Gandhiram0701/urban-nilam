import { getProjects } from "@/lib/content";
import ProjectsClient from "./ProjectsClient";

/** Projects page — server component fetches content, client shell handles tabs. */
export default async function ProjectsPage() {
  const projects = await getProjects();
  return <ProjectsClient initialProjects={projects} />;
}
