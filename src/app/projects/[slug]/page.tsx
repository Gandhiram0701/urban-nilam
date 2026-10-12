import { getProjectBySlug, getProjectSlugs } from "@/lib/content";
import { notFound } from "next/navigation";
import Writeup from "@/components/Writeup";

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
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  return (
    <section className="px-10 py-24 max-w-[1440px] mx-auto">
      <div className="eyebrow opacity-55 mb-6">[PLACEHOLDER · DETAIL]</div>
      <h1 className="serif text-[64px] leading-[0.9] tracking-[-0.035em] max-md:text-[26px]">
        {project.name}
      </h1>
      <p className="font-body text-[18px] opacity-78 mt-6">{project.location}</p>
      <div className="mt-10">
        <Writeup blocks={project.body} />
      </div>
    </section>
  );
}
