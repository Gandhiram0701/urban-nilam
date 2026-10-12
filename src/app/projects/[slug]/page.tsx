import { notFound } from "next/navigation";
import {
  getProjectBySlug,
  getProjectSlugs,
  getSiteSettings,
  getDefaultConnectivity,
  getDefaultAmenities,
} from "@/lib/content";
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

export default async function ProjectDetailPage({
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
