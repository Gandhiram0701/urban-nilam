import Link from "next/link";
import type { Project } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import { urlFor } from "@/lib/url";

interface Props {
  projects: Project[];
}

/**
 * Chosen Projects grid — design.md §1.7. Audit cleanup: dropped the
 * "[CHOSEN · PROJECTS]" bracket eyebrow and the "NN / 06" slash counter overlay.
 */
export default function ChosenGrid({ projects }: Props) {
  return (
    <section className="px-10 py-[120px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <div className="flex items-baseline justify-between mb-[60px] max-md:mb-7">
        <div>
          <div className="eyebrow opacity-55 mb-6">Chosen projects</div>
          <h2 className="serif text-[44px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[24px]">
            A curated slate.
          </h2>
        </div>
        <Link href="/projects" className="eyebrow opacity-85 inline-flex items-center min-h-[44px]">
          View the full index →
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-10 max-md:grid-cols-1 max-md:gap-8">
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="block cursor-pointer animate-fade-up"
            style={{ animationDelay: `${i * 0.12}s` }}
          >
            <div
              className="relative aspect-[4/5] rounded-10 overflow-hidden max-md:aspect-[4/3]"
              style={{ background: p.color }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${urlFor(p.img)})` }}
              />
              <div className="absolute top-[18px] left-[18px]">
                <StatusBadge label={p.status || "-"} />
              </div>
            </div>
            <div className="pt-5">
              <div className="eyebrow opacity-55 mb-3">{p.location}</div>
              <h3 className="serif text-[32px] leading-[0.95] tracking-[-0.02em] m-0 mb-4 max-md:text-[24px]">
                {p.name}
              </h3>
              <div className="flex justify-between pt-[14px] border-t border-espresso/12">
                <span className="font-body text-[13px] opacity-65">{p.type || "-"}</span>
                <span className="data text-[13px] opacity-85">
                  {p.landArea || "-"}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
