import type { Office } from "@/types";
import LiveIndicator from "@/components/LiveIndicator";

interface Props {
  address: string;
  phone?: string;
  whatsappDisplay: string;
  email?: string;
  offices: Office[];
}

/** Contact info sidebar — design.md §5.2. (Audit: GPS coordinates dropped.) */
export default function ContactInfo({
  address,
  phone,
  whatsappDisplay,
  email,
  offices,
}: Props) {
  const hqCity = offices.find((o) => o.isHQ)?.city ?? "Coimbatore";
  return (
    <div className="flex flex-col gap-14">
      <div>
        <div className="eyebrow opacity-55 mb-4" style={{ fontSize: "11px" }}>Head office</div>
        <p className="serif text-[26px] leading-[1.4] m-0 max-md:text-[22px]">{address}</p>
      </div>
      <div>
        <div className="eyebrow opacity-55 mb-4" style={{ fontSize: "11px" }}>Direct</div>
        <div className="flex flex-col gap-2">
          <a
            href={`https://wa.me/${whatsappDisplay.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="serif text-[24px] leading-[1.55] max-md:text-[20px]"
          >
            {whatsappDisplay}
          </a>
          {phone ? (
            <a href={`tel:${phone}`} className="serif text-[24px] leading-[1.55] opacity-78 max-md:text-[20px]">
              {phone}
            </a>
          ) : null}
          {email ? (
            <a href={`mailto:${email}`} className="font-body opacity-78 mt-1" style={{ fontSize: "14px" }}>
              {email}
            </a>
          ) : null}
        </div>
      </div>
      <div>
        <div className="eyebrow opacity-55 mb-4" style={{ fontSize: "11px" }}>Regional offices</div>
        <ul className="flex flex-col gap-3">
          {offices.map((o) => (
            <li key={o.name} className="flex items-baseline justify-between gap-4">
              <span className="font-body" style={{ fontSize: "15px" }}>
                {o.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div
        className="relative h-[280px] rounded-md overflow-hidden border border-espresso/8"
        style={{ background: "#F1EBDE" }}
      >
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(rgba(42,31,23,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(42,31,23,0.05) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ animation: "pulse-brass 1.8s infinite" }}
        >
          <LiveIndicator size="lg" />
        </div>
        <span className="absolute top-4 left-4 eyebrow bg-ivory/85 backdrop-blur-[6px] rounded-pill px-3 py-1" style={{ fontSize: "11px" }}>
          {hqCity}, Tamil Nadu
        </span>
      </div>
    </div>
  );
}
