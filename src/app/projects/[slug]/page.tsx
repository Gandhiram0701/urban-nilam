import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  getProjectBySlug,
  getProjectSlugs,
  getSiteSettings,
  getDefaultConnectivity,
  getDefaultAmenities,
} from "@/lib/content";
import { pageMetadata, projectJsonLd } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import ProjectViewTracker from "@/components/detail/ProjectViewTracker";
import DetailHero from "@/components/detail/DetailHero";
import SidebarNav from "@/components/detail/SidebarNav";
import OverviewBlock from "@/components/detail/OverviewBlock";
import LiveInventory from "@/components/detail/LiveInventory";
import GalleryAccordion from "@/components/detail/GalleryAccordion";
import MasterPlan from "@/components/detail/MasterPlan";
import AmenitiesGrid from "@/components/detail/AmenitiesGrid";
import LocationMap from "@/components/detail/LocationMap";
import WriteupSection from "@/components/detail/WriteupSection";
import EnquireCTA from "@/components/detail/EnquireCTA";

export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return pageMetadata({ title: "Project not found", description: "", path: `/projects/${slug}` });
  return pageMetadata({
    title: project.name,
    description:
      project.tagline || project.overview?.slice(0, 160) || `${project.name} — ${project.location}.`,
    path: `/projects/${project.slug}`,
    ogImage: project.img,
  });
}

/**
 * Shell renders instantly; the body (which awaits `params`) streams in under a
 * <Suspense>. Clears the Next 16 "params outside Suspense" warning and gives
 * client-side navigations an instant shell.
 */
export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<DetailShell />}>
      <ProjectDetailBody params={params} />
    </Suspense>
  );
}

function DetailShell() {
  return (
    <section className="px-10 pt-24 max-w-content-max mx-auto max-md:px-5">
      <div className="eyebrow opacity-55">Loading…</div>
    </section>
  );
}

async function ProjectDetailBody({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, settings, defaultConnectivity, defaultAmenities] = await Promise.all([
    getProjectBySlug(slug),
    getSiteSettings(),
    getDefaultConnectivity(),
    getDefaultAmenities(),
  ]);
  if (!project) notFound();

  const connectivity =
    project.connectivity && project.connectivity.length > 0
      ? project.connectivity
      : defaultConnectivity;
  const amenities =
    project.amenities && project.amenities.length > 0 ? project.amenities : defaultAmenities;
  const whatsappDigits = settings.whatsapp.replace(/\D/g, "");

  return (
    <>
      <JsonLd data={projectJsonLd(project)} />
      <ProjectViewTracker slug={project.slug} name={project.name} />
      <DetailHero project={project} />
      <section className="px-10 pb-20 max-w-content-max mx-auto max-md:px-5">
        <div className="grid grid-cols-[240px_1fr] gap-[100px] max-md:grid-cols-1 max-md:gap-6">
          <SidebarNav />
          <div>
            <OverviewBlock project={project} />
            <LiveInventory project={project} />
            <GalleryAccordion project={project} />
            <MasterPlan project={project} />
            <AmenitiesGrid amenities={amenities} />
            <LocationMap project={project} connectivity={connectivity} />
            <WriteupSection project={project} />
            <EnquireCTA project={project} whatsappDigits={whatsappDigits} />
          </div>
        </div>
      </section>
    </>
  );
}
