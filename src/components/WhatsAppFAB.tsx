"use client";

import WhatsAppIcon from "./icons/WhatsAppIcon";
import { fireEvent } from "@/lib/analytics";

interface Props {
  whatsappDigits: string;
}

/**
 * WhatsApp action — audit §06/§07. The brand's best asset, made persistent
 * with a human promise.
 *   Desktop (md+): floating brass pill, bottom-right, with same-day reply line.
 *   Mobile (<md):  full-width sticky bottom bar, always one thumb-tap away,
 *                  52px tall (comfortably >44px tap target).
 */
export default function WhatsAppFAB({ whatsappDigits }: Props) {
  if (!whatsappDigits) return null;
  const href = `https://wa.me/${whatsappDigits}`;
  const onClick = () => fireEvent("whatsapp_click", { source: "fab" });

  return (
    <>
      {/* Desktop floating pill */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Urban Nilam — same-day reply"
        onClick={onClick}
        className="fixed bottom-6 right-6 z-[60] inline-flex items-center gap-3 pl-5 pr-6 py-[14px] bg-brass text-ivory rounded-pill max-md:hidden"
        style={{ boxShadow: "0 10px 30px rgba(42,31,23,0.25)" }}
      >
        <WhatsAppIcon width={22} height={22} />
        <span className="flex flex-col leading-tight">
          <span className="eyebrow" style={{ fontSize: "13px" }}>
            Message us on WhatsApp
          </span>
          <span className="font-body opacity-80" style={{ fontSize: "11px" }}>
            Same-day reply · Tamil or English
          </span>
        </span>
      </a>

      {/* Mobile sticky bottom bar */}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Urban Nilam — same-day reply"
        onClick={onClick}
        className="hidden max-md:flex fixed bottom-0 inset-x-0 z-[60] items-center justify-center gap-3 bg-brass text-ivory"
        style={{
          minHeight: "56px",
          paddingBottom: "env(safe-area-inset-bottom, 0px)",
          boxShadow: "0 -6px 24px rgba(42,31,23,0.22)",
        }}
      >
        <WhatsAppIcon width={22} height={22} />
        <span className="flex flex-col leading-tight py-2">
          <span className="eyebrow" style={{ fontSize: "14px" }}>
            Message us on WhatsApp
          </span>
          <span className="font-body opacity-85" style={{ fontSize: "11px" }}>
            We reply the same day · Tamil or English
          </span>
        </span>
      </a>
    </>
  );
}
