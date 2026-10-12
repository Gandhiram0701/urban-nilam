import Link from "next/link";
import type { Project } from "@/types";
import { urlFor } from "@/lib/content";
import StatusBadge from "@/components/StatusBadge";
import MaskReveal from "@/components/MaskReveal";

interface Props {
  project: Project;
}

/** Detail header + full-width hero image — design.md §3.2. */
export default function DetailHero({ project: p }: Props) {
  return (
    <section className="px-10 pt-10 pb-16 max-w-content-max mx-auto max-md:px-5 max-md:pt-6">
      <Link href="/projects" className="eyebrow opacity-55 inline-block mb-10 hover:opacity-100">
        ← [BACK TO INDEX]
      </Link>
      <div className="grid grid-cols-[1.4fr_1fr] gap-[60px] items-end mb-10 max-md:grid-cols-1 max-md:gap-5">
        <div>
          <div className="eyebrow opacity-55 mb-6">
            — {p.location} · {p.type || "—"}
          </div>
          <h1 className="serif text-[64px] leading-[0.9] tracking-[-0.035em] m-0 max-md:text-[26px]">
            <MaskReveal>{p.name}</MaskReveal>
          </h1>
        </div>
        <div className="pb-2 flex flex-col gap-5">
          {p.tagline ? (
            <p className="serif italic text-[22px] leading-[1.35] opacity-75 m-0 max-md:text-[16px]">
              {p.tagline}
            </p>
          ) : null}
          <div>
            <StatusBadge label={p.status || "—"} />
          </div>
        </div>
      </div>
      <div
        className="relative h-[640px] rounded-xl overflow-hidden max-md:h-[340px] max-[480px]:h-[280px]"
        style={{ background: p.color }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${urlFor(p.img)})` }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(241,235,222,0.25) 0%, transparent 40%, rgba(241,235,222,0.6) 100%)",
          }}
        />
        <div className="absolute top-6 left-6 flex gap-2">
          <StatusBadge label={`[${p.city.toUpperCase()}]`} />
          {p.coords ? <StatusBadge label={p.coords} /> : null}
        </div>
      </div>
    </section>
  );
}
