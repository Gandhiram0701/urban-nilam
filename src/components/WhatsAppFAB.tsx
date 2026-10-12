"use client";

import WhatsAppIcon from "./icons/WhatsAppIcon";
import { fireEvent } from "@/lib/analytics";

interface Props {
  whatsappDigits: string;
}

/** Sticky brass pill — design.md §5.7. Fires 'whatsapp_click' on tap. */
export default function WhatsAppFAB({ whatsappDigits }: Props) {
  if (!whatsappDigits) return null;
  return (
    <a
      href={`https://wa.me/${whatsappDigits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp Urban Nilam"
      onClick={() => fireEvent("whatsapp_click", { source: "fab" })}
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
