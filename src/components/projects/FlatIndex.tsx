import Link from "next/link";
import type { Project } from "@/types";

interface Props {
  projects: Project[];
}

/** Flat index — design.md §2.6, prototype table-style rows. */
export default function FlatIndex({ projects }: Props) {
  return (
    <section className="px-10 py-20 max-w-content-max mx-auto max-md:px-5 max-md:py-12">
      <div className="eyebrow opacity-55 mb-10">[FULL · INDEX]</div>
      <div className="border-t border-espresso/15">
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/projects/${p.slug}`}
            className="grid items-center border-b border-espresso/8 py-6 px-0 hover:bg-espresso/[0.03] hover:px-5 transition-[padding,background] duration-500 group"
            style={{
              gridTemplateColumns: "60px 1.4fr 1fr 1fr 120px 40px",
              gap: "30px",
            }}
          >
            <span className="font-body opacity-55 tabular-nums max-md:hidden" style={{ fontSize: "13px" }}>
              {String(p.n).padStart(2, "0")}
            </span>
            <h3 className="serif text-[28px] leading-[1] tracking-[-0.015em] m-0 max-md:text-[20px] max-md:col-span-6">
              {p.name}
            </h3>
            <span className="font-body opacity-70 max-md:hidden" style={{ fontSize: "14px" }}>
              {p.location}
            </span>
            <span className="eyebrow opacity-55 max-md:hidden" style={{ fontSize: "12px" }}>
              {p.type || "-"}
            </span>
            <span className="eyebrow opacity-55 max-md:hidden" style={{ fontSize: "12px" }}>
              {p.status || "-"}
            </span>
            <span className="opacity-55 group-hover:opacity-100 transition-opacity max-md:hidden">→</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
