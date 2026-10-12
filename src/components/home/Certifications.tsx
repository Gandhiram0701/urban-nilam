import Link from "next/link";
import type { Certification } from "@/types";
import SectionHeader from "@/components/SectionHeader";

interface Props {
  certifications: Certification[];
}

/** Certifications 6-col grid — design.md §1.9, prototype lines 494-519. */
export default function Certifications({ certifications }: Props) {
  const visible = certifications.filter((c) => c.name);
  return (
    <section className="px-10 py-[120px] pb-20 border-t border-espresso/8 max-md:px-5 max-md:py-14">
      <div className="max-w-content-max mx-auto">
        <SectionHeader
          eyebrow="[CERTIFIED · APPROVED]"
          heading="Cleared, on paper."
          headingSize={40}
          body="Every project we sell is DTCP-approved and RERA-registered with clear title. Our practice is a member of the industry bodies that keep the trade honest."
        />
        <div className="grid grid-cols-6 gap-0 border-t border-b border-espresso/15 max-md:grid-cols-3 max-[480px]:grid-cols-2">
          {visible.map((c, i) => (
            <div
              key={c.name}
              className={`p-12 px-6 border-r border-espresso/15 last:border-r-0 text-center max-md:p-6 max-md:px-3 max-md:[&:nth-child(3n)]:border-r-0 max-[480px]:[&:nth-child(2n)]:border-r-0 ${
                i >= 3 ? "max-md:border-t max-md:border-espresso/15" : ""
              }`}
            >
              <div className="h-[72px] flex items-center justify-center mb-5">
                <div className="serif text-[28px] leading-[1] tracking-[-0.02em] opacity-90">
                  {c.mark}
                </div>
              </div>
              <div className="eyebrow opacity-85 mb-2" style={{ fontSize: "12px" }}>
                {c.name}
              </div>
              <div
                className="font-body opacity-50 tracking-[0.08em]"
                style={{ fontSize: "12px" }}
              >
                {c.subtitle}
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-7 max-md:flex-col max-md:items-start max-md:gap-3">
          <span className="font-body opacity-50" style={{ fontSize: "14px" }}>
            — Regulatory memberships &amp; project approvals.
          </span>
          <Link href="/contact" className="eyebrow opacity-80">
            Request registrations →
          </Link>
        </div>
      </div>
    </section>
  );
}
