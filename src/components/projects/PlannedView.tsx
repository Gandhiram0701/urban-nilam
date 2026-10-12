import type { Project } from "@/types";
import PillButton from "@/components/PillButton";

interface Props {
  projects: Project[];
}

/** Planned tab — design.md §2.5 horizon-grow rows. */
export default function PlannedView({ projects }: Props) {
  return (
    <section className="px-10 pt-16 pb-20 max-w-content-max mx-auto max-md:px-5">
      <div className="flex items-baseline justify-between mb-14 max-md:flex-col max-md:gap-3">
        <h2 className="serif text-[56px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[26px]">
          Coming to the ground.
        </h2>
        <span className="eyebrow opacity-55 tabular-nums">
          [{String(projects.length).padStart(2, "0")} · PLANNED]
        </span>
      </div>
      <div>
        {projects.map((p, i) => (
          <div
            key={p.slug}
            className="relative py-20 border-b border-espresso/10 max-md:py-10"
            style={{ animationDelay: `${i * 0.14}s` }}
          >
            <div
              className="absolute left-0 top-0 h-px bg-brass animate-horizon origin-left"
              style={{ animationDelay: `${i * 0.14}s`, width: "100%" }}
            />
            <div className="grid grid-cols-[200px_1fr_auto] gap-14 items-start max-md:grid-cols-1 max-md:gap-5">
              <div>
                <div className="eyebrow opacity-55 mb-2" style={{ fontSize: "11px" }}>
                  {p.coords || "COORDS TBD"}
                </div>
                <div className="eyebrow opacity-85 tabular-nums" style={{ fontSize: "12px" }}>
                  {p.launchTimeline || p.status || "UPCOMING"}
                </div>
              </div>
              <div>
                <div className="eyebrow opacity-55 mb-4">
                  COMING TO {(p.location || "«LOCATION»").toUpperCase()}
                </div>
                <h3 className="serif text-[72px] leading-[0.9] tracking-[-0.04em] m-0 mb-5 max-md:text-[28px]">
                  {p.name}
                </h3>
                <p className="serif italic text-[22px] leading-[1.3] opacity-70 m-0 max-w-[640px] max-md:text-[16px]">
                  {p.tagline || p.overview || "«CONFIRM tagline»"}
                </p>
              </div>
              <div className="flex flex-col gap-3 max-md:flex-row max-md:flex-wrap">
                <PillButton href="/contact" variant="brass" size="md">
                  Register interest →
                </PillButton>
                <PillButton href={`/projects/${p.slug}`} variant="outlined" size="md">
                  Learn more →
                </PillButton>
              </div>
            </div>
          </div>
        ))}
        {projects.length === 0 ? (
          <div className="font-body opacity-55 py-16 text-center">
            No planned projects to show yet.
          </div>
        ) : null}
      </div>
      <div className="mt-14 p-10 border border-dashed border-espresso/15 rounded-xl text-center">
        <p className="serif text-[22px] leading-[1.3] opacity-75 m-0 max-md:text-[18px]">
          More sites under diligence. The road stretches forward.
        </p>
      </div>
    </section>
  );
}
