import WhatsAppIcon from "./icons/WhatsAppIcon";
import { siteSettings } from "@/data/site-settings";

/** Sticky brass pill — design.md §5.7. */
export default function WhatsAppFAB() {
  const number = siteSettings.whatsapp.replace(/\D/g, "");
  if (!number) return null;
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Urban Nilam"
      className="fixed bottom-6 right-6 z-[60] inline-flex items-center gap-[10px] px-[22px] py-[14px] bg-brass text-ivory rounded-pill"
      style={{ boxShadow: "0 10px 30px rgba(42,31,23,0.25)" }}
    >
      <WhatsAppIcon width={20} height={20} />
      <span className="eyebrow" style={{ fontSize: "12px" }}>
        WhatsApp
      </span>
    </a>
  );
}
