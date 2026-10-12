import Link from "next/link";
import type { Project } from "@/types";
import { urlFor } from "@/lib/content";
import FadeUp from "@/components/FadeUp";

interface Props {
  projects: Project[];
}

/** Completed tab — design.md §2.3. */
export default function CompletedView({ projects }: Props) {
  return (
    <section className="px-10 pt-16 pb-20 max-w-content-max mx-auto max-md:px-5">
      <div className="flex items-baseline justify-between mb-14 max-md:flex-col max-md:gap-3">
        <h2 className="serif text-[56px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[26px]">
          Handed over.
        </h2>
        <span className="eyebrow opacity-55 tabular-nums">
          [{String(projects.length).padStart(2, "0")} · DELIVERED]
        </span>
      </div>
      <div>
        {projects.map((p, i) => (
          <FadeUp key={p.slug} delay={i * 120}>
            <Link
              href={`/projects/${p.slug}`}
              className="grid grid-cols-[1fr_1.2fr] gap-[60px] items-center py-[60px] border-b border-espresso/10 group max-md:grid-cols-1 max-md:gap-6 max-md:py-8"
            >
              <div
                className="relative aspect-[4/3] rounded-14 overflow-hidden"
                style={{ background: p.color }}
              >
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url(${urlFor(p.img)})` }}
                />
                {p.deliveryYear ? (
                  <div className="absolute bottom-6 right-6 serif text-ivory text-[96px] leading-[0.85] tracking-[-0.04em] opacity-85 tabular-nums max-md:text-[44px]">
                    {p.deliveryYear}
                  </div>
                ) : null}
                <div className="absolute top-6 left-6 eyebrow bg-ivory/85 backdrop-blur-[6px] rounded-pill px-3 py-1" style={{ fontSize: "11px" }}>
                  Delivered
                </div>
              </div>
              <div>
                <div className="eyebrow opacity-55 mb-4">— {p.location} · {p.type || "—"}</div>
                <h3 className="serif text-[64px] leading-[0.9] tracking-[-0.035em] m-0 mb-5 max-md:text-[26px]">
                  {p.name}
                </h3>
                <p className="font-body text-[18px] leading-[1.65] opacity-78 mb-8 max-w-[520px]">
                  {p.tagline || p.overview}
                </p>
                <div className="grid grid-cols-3 gap-10 border-t border-espresso/10 pt-7 max-md:gap-5">
                  <div>
                    <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>LAND</div>
                    <div className="font-body text-[15px] tabular-nums">{p.landArea || "—"}</div>
                  </div>
                  <div>
                    <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>RERA</div>
                    <div className="font-body text-[13px] tabular-nums break-all">
                      {p.rera || "«CONFIRM»"}
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="eyebrow opacity-85 group-hover:opacity-100">View →</span>
                  </div>
                </div>
              </div>
            </Link>
          </FadeUp>
        ))}
        {projects.length === 0 ? (
          <div className="font-body opacity-55 py-16 text-center">
            No delivered projects yet.
          </div>
        ) : null}
      </div>
    </section>
  );
}
