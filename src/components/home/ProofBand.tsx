import SectionHeader from "@/components/SectionHeader";

interface Props {
  foundedYear: number;
}

/**
 * Proof band (audit §04 step 4, §06 "say the real numbers", §08 folds in the
 * killed Certifications wall). Replaces the old 0+ StatsCounter and the
 * «CONFIRM» certifications grid. Leads with confident, true facts; shows only
 * approvals that are actually confirmed (drops any «CONFIRM» placeholder).
 */
const PROOF_POINTS = [
  { value: "6", label: "projects, every title clean" },
  { value: "2021", label: "building across Tamil Nadu since" },
  { value: "100%", label: "DTCP-approved, RERA-registered" },
];

export default function ProofBand(_: Props) {
  return (
    <section className="px-10 py-[120px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <SectionHeader
        eyebrow="The proof"
        heading="Cleared on paper,"
        italicPhrase="before it's cleared for sale."
        headingSize={44}
        body="The approvals aren't a sales pitch — they're the quiet reassurance that the ground is yours, cleanly, for good. Read every document yourself."
      />

      <div className="grid grid-cols-3 gap-0 border-t border-b border-espresso/15 max-md:grid-cols-1">
        {PROOF_POINTS.map((p, i) => (
          <div
            key={p.label}
            className={`p-10 border-r border-espresso/15 last:border-r-0 max-md:p-7 max-md:border-r-0 ${
              i > 0 ? "max-md:border-t max-md:border-espresso/15" : ""
            }`}
          >
            <div className="serif text-[48px] leading-[1] tracking-[-0.02em] max-md:text-[36px]">
              {p.value}
            </div>
            <div className="font-body text-[15px] leading-[1.5] opacity-70 mt-3 max-w-[220px]">
              {p.label}
            </div>
          </div>
        ))}
      </div>

    </section>
  );
}
