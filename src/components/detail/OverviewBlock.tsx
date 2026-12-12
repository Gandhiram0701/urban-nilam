import type { Project } from "@/types";
import MaskReveal from "@/components/MaskReveal";

interface Props {
  project: Project;
}

/** Overview — pull quote + 3-stat grid. design.md §3.4. */
export default function OverviewBlock({ project: p }: Props) {
  return (
    <div id="overview" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">Overview</div>
      <p className="serif text-[28px] leading-[1.3] tracking-[-0.015em] m-0 max-w-[760px] mb-12 max-md:text-[20px]">
        <MaskReveal>{p.overview || p.tagline || ""}</MaskReveal>
      </p>
      <div className="grid grid-cols-3 gap-10 max-md:grid-cols-1 max-md:gap-5">
        <div>
          <div className="eyebrow opacity-55 mb-3" style={{ fontSize: "11px" }}>Land area</div>
          <div className="serif text-[32px] leading-[0.95] tracking-[-0.02em] max-md:text-[22px]">
            {p.landArea || "-"}
          </div>
        </div>
        <div>
          <div className="eyebrow opacity-55 mb-3" style={{ fontSize: "11px" }}>
            {p.config ? "Built-up · config" : "Type"}
          </div>
          <div className="serif text-[32px] leading-[0.95] tracking-[-0.02em] max-md:text-[22px]">
            {p.config || p.type || "-"}
          </div>
        </div>
        <div>
          <div className="eyebrow opacity-55 mb-3" style={{ fontSize: "11px" }}>
            RERA / approval
          </div>
          <div className="data text-[15px] leading-[1.4] break-all">
            {p.rera || "-"}
          </div>
          <div className="font-body opacity-55 mt-2" style={{ fontSize: "13px" }}>
            {p.approval || "DTCP & RERA"}
          </div>
        </div>
      </div>
    </div>
  );
}
