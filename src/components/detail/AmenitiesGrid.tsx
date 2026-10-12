import type { Amenity } from "@/types";
import { AMENITY_ICONS, type AmenityIconKey } from "@/components/icons/AmenityIcons";

interface Props {
  amenities: Amenity[];
}

/** Amenities 4×2 grid — design.md §3.8. */
export default function AmenitiesGrid({ amenities }: Props) {
  const list = amenities.length > 0 ? amenities : [];
  return (
    <div id="amenities" className="py-24 border-b border-espresso/8 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">[05 · AMENITIES]</div>
      <p className="serif text-[28px] leading-[1.2] m-0 mb-12 max-w-[620px] max-md:text-[20px]">
        Built once, and built to last.
      </p>
      <div className="grid grid-cols-4 gap-0 border-t border-b border-espresso/10 max-md:grid-cols-2">
        {list.map((a, i) => {
          const Icon = AMENITY_ICONS[a.iconKey as AmenityIconKey] ?? AMENITY_ICONS.gate;
          return (
            <div
              key={`${a.label}-${i}`}
              className="p-10 border-r border-b border-espresso/10 last:border-r-0 [&:nth-child(4n)]:border-r-0 max-md:p-6 max-md:[&:nth-child(2n)]:border-r-0"
            >
              <Icon className="mb-5" />
              <div className="eyebrow opacity-85 mb-2" style={{ fontSize: "12px" }}>
                {a.label}
              </div>
              <div className="font-body opacity-55 tracking-[0.08em]" style={{ fontSize: "12px" }}>
                {a.subtitle}
              </div>
            </div>
          );
        })}
      </div>
      <p className="font-body opacity-55 mt-5" style={{ fontSize: "13px" }}>
        — Standard across every Urban Nilam project. Some vary by site; details in the brochure.
      </p>
    </div>
  );
}
