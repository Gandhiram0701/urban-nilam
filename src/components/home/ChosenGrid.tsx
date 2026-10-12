import Link from "next/link";
import type { Project } from "@/types";
import StatusBadge from "@/components/StatusBadge";
import { urlFor } from "@/lib/content";

interface Props {
  projects: Project[];
}

/** Chosen Projects 6-card grid — design.md §1.7, prototype lines 450-485. */
export default function ChosenGrid({ projects }: Props) {
  return (
    <section className="px-10 py-[140px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <div className="flex items-baseline justify-between mb-[60px] max-md:mb-7">
        <div>
          <div className="eyebrow opacity-55 mb-6">[CHOSEN · PROJECTS]</div>
          <h2 className="serif text-[44px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[22px]">
            A curated slate.
          </h2>
        </div>
        <Link href="/projects" className="eyebrow opacity-85">
          View the full index →
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-10 max-md:grid-cols-2 max-md:gap-5 max-[480px]:grid-cols-1">
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="block cursor-pointer animate-fade-up"
            style={{ animationDelay: `${i * 0.12}s` }}
          >
            <div
              className="relative aspect-[4/5] rounded-10 overflow-hidden max-md:aspect-[4/3] max-[480px]:aspect-[3/2]"
              style={{ background: p.color }}
            >
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${urlFor(p.img)})` }}
              />
              <div className="absolute top-[18px] left-[18px]">
                <StatusBadge label={p.status || "—"} />
              </div>
              <div className="absolute top-[18px] right-[18px]">
                <span className="eyebrow text-ivory opacity-90" style={{ fontSize: "11px" }}>
                  {String(p.n).padStart(2, "0")} / 06
                </span>
              </div>
            </div>
            <div className="pt-5">
              <div className="eyebrow opacity-55 mb-3">— {p.location}</div>
              <h3 className="serif text-[32px] leading-[0.95] tracking-[-0.02em] m-0 mb-4 max-md:text-[22px]">
                {p.name}
              </h3>
              <div className="flex justify-between pt-[14px] border-t border-espresso/12">
                <span className="font-body text-[13px] opacity-65">{p.type || "—"}</span>
                <span className="font-body text-[13px] opacity-85 tabular-nums">
                  {p.landArea || "—"}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
