import Link from "next/link";
import LogoMark from "./icons/LogoMark";
import { siteSettings } from "@/data/site-settings";

const EXPLORE = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

// Static copyright year — avoids Next 16 Cache Components complaint about
// `new Date()` during static generation. Bump each January.
const COPYRIGHT_YEAR = 2026;

export default function Footer() {
  const year = COPYRIGHT_YEAR;
  const hq = siteSettings.offices.find((o) => o.isHQ);
  const hqCoords = hq?.coordinates ?? "N 11.02° · E 76.96°";

  return (
    <footer className="border-t border-espresso/8 bg-ivory pt-20 pb-10 px-10 max-md:pt-14 max-md:px-5">
      <div className="max-w-content-max mx-auto">
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-[60px] max-md:grid-cols-2 max-md:gap-10 max-[480px]:grid-cols-1 max-[480px]:gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-6">
              <LogoMark width={36} height={31} />
              <span className="serif text-[40px] font-bold tracking-[-0.03em] leading-[0.95]">
                {siteSettings.siteName}
              </span>
            </div>
            <p className="font-body text-[15px] leading-[1.7] opacity-78 max-w-[320px] whitespace-pre-line">
              {`${siteSettings.tagline}\nCoimbatore · Chennai · Tamil Nadu.`}
            </p>
          </div>

          {/* Explore */}
          <div>
            <div className="eyebrow opacity-55 mb-5">Explore</div>
            <ul className="flex flex-col gap-3 font-body text-[15px]">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Offices */}
          <div>
            <div className="eyebrow opacity-55 mb-5">Offices</div>
            <ul className="flex flex-col gap-3 font-body text-[15px]">
              {siteSettings.offices.map((o) => (
                <li key={o.name} className="tabular-nums">
                  {o.name}
                </li>
              ))}
            </ul>
          </div>

          {/* Fine print */}
          <div>
            <div className="eyebrow opacity-55 mb-5">Fine print</div>
            <ul className="flex flex-col gap-3 font-body text-[15px] opacity-78">
              <li>RERA · Per project</li>
              <li>DTCP approved</li>
              <li>
                <Link href="/privacy">Privacy · Terms</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-espresso/8 mt-16 pt-7 max-md:flex-col max-md:items-start max-md:gap-3">
          <div
            className="eyebrow opacity-55"
            style={{ fontSize: "12px" }}
          >{`© ${year} ${siteSettings.legalEntity}`}</div>
          <div
            className="eyebrow opacity-55 tabular-nums"
            style={{ fontSize: "12px" }}
          >
            {`MADE IN ${hq?.city?.toUpperCase() ?? "COIMBATORE"} · ${hqCoords}`}
          </div>
        </div>
      </div>
    </footer>
  );
}
