"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import LogoMark from "./icons/LogoMark";
import { HamburgerIcon, CloseIcon } from "./icons/NavIcons";
import TextRoll from "./TextRoll";
import PillButton from "./PillButton";
interface Props {
  siteName: string;
  foundedYear: number;
  whatsappDigits: string;
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

/**
 * Settings arrive as props (not imported) so the Sanity swap flows top-down
 * from layout.tsx. Keeps this client component free of any content-source
 * imports — same pattern Footer + WhatsAppFAB follow.
 */
export default function Navbar({ siteName, foundedYear, whatsappDigits }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const foundedLabel = `[EST · ${foundedYear}]`;

  return (
    <>
      <nav
        className="fixed top-0 inset-x-0 z-50 bg-ivory/72 border-b border-espresso/8"
        style={{ backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)" }}
      >
        <div className="max-w-content-max mx-auto flex items-center justify-between py-5 px-10 max-md:py-3 max-md:px-5">
          <Link href="/" className="flex items-center gap-3 text-espresso">
            <LogoMark width={28} height={24} />
            <span className="serif text-[28px] font-bold tracking-[-0.02em] leading-none">
              {siteName}
            </span>
            <span
              className="eyebrow opacity-40 ml-2 tabular-nums max-md:hidden"
              style={{ fontSize: "12px" }}
            >
              {foundedLabel}
            </span>
          </Link>

          <div className="flex items-center gap-11 max-md:hidden">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="eyebrow"
                style={{ fontSize: "14px" }}
              >
                <TextRoll text={l.label} />
              </Link>
            ))}
            <PillButton href="/contact" variant="nav" size="sm">
              Enquire →
            </PillButton>
          </div>

          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="hidden max-md:flex items-center justify-center w-10 h-10 cursor-pointer"
          >
            <HamburgerIcon />
          </button>
        </div>
      </nav>

      {open ? (
        <div
          className="fixed inset-0 z-[100] flex flex-col max-md:flex"
          style={{
            background: "rgba(241,235,222,0.98)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="flex items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-center gap-3 text-espresso">
              <LogoMark width={40} height={35} />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="w-10 h-10 flex items-center justify-center cursor-pointer"
            >
              <CloseIcon />
            </button>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center gap-7">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="serif text-[32px] tracking-[-0.02em]"
              >
                {l.label}
              </Link>
            ))}
            {whatsappDigits ? (
              <div className="mt-6">
                <PillButton
                  href={`https://wa.me/${whatsappDigits}`}
                  variant="brass"
                  size="lg"
                  external
                >
                  WhatsApp →
                </PillButton>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
