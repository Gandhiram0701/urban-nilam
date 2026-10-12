import type { Office } from "@/types";

interface Props {
  offices: Office[];
}

const DESCRIPTIONS: Record<string, string> = {
  Coimbatore:
    "Head office. Plotted developments across the Mettupalayam, Thudiyalur and Narasimhanaickenpalayam corridors.",
  Chennai:
    "Villas, plotted and select commercial projects along the ECR, Avadi and Guindy belts.",
};

/** Regional presence — design.md §4.5. */
export default function RegionalPresence({ offices }: Props) {
  const regions = [
    ...offices,
    { name: "Across TN", city: "Across TN", isHQ: false, coordinates: "" },
  ];
  return (
    <section className="px-10 py-[120px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <div className="eyebrow opacity-55 mb-7">[REGIONAL · PRESENCE]</div>
      <h2 className="serif text-[44px] leading-[0.95] tracking-[-0.03em] m-0 mb-14 max-md:text-[22px]">
        Where we build.
      </h2>
      <div className="grid grid-cols-3 border-t border-b border-espresso/15 max-md:grid-cols-1">
        {regions.map((r, i) => (
          <div
            key={r.name}
            className={`p-10 ${i < regions.length - 1 ? "border-r border-espresso/15" : ""} max-md:border-r-0 max-md:border-b max-md:border-espresso/15`}
          >
            <h3 className="serif text-[44px] leading-[0.95] tracking-[-0.03em] m-0 mb-4 max-md:text-[26px]">
              {r.city}
              {r.isHQ ? <span className="eyebrow opacity-55 ml-3" style={{ fontSize: "11px" }}>[HQ]</span> : null}
            </h3>
            {r.coordinates ? (
              <div className="eyebrow opacity-55 mb-5 tabular-nums" style={{ fontSize: "11px" }}>
                {r.coordinates}
              </div>
            ) : (
              <div className="eyebrow opacity-55 mb-5" style={{ fontSize: "11px" }}>
                — UPCOMING
              </div>
            )}
            <p className="font-body text-[15px] leading-[1.7] opacity-78 m-0">
              {DESCRIPTIONS[r.city] ??
                "Reach-out projects brewing — the next pins on the map."}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
