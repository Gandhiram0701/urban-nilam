import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import PageTransition from "@/components/PageTransition";
import JsonLd from "@/components/JsonLd";
import Analytics from "@/components/Analytics";
import { getSiteSettings } from "@/lib/content";
import { pickNavbarProps, pickFooterProps, pickFabProps } from "@/lib/layoutProps";
import { organisationJsonLd, siteUrl } from "@/lib/seo";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  weight: ["400", "500", "700"],
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  weight: ["400", "500", "600"],
  display: "swap",
});

const spaciloMono = localFont({
  src: "../../public/fonts/Spacilo-Mono.ttf",
  variable: "--font-spacilo-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Urban Nilam — Foundation for generations.",
    template: "%s · Urban Nilam",
  },
  description:
    "Urban Nilam — plotted developments across Coimbatore and Chennai. Every plot cleared on paper before it's cleared for sale.",
  applicationName: "Urban Nilam",
  authors: [{ name: "Urban Nilam" }],
  keywords: [
    "Urban Nilam",
    "plotted development Coimbatore",
    "plotted development Chennai",
    "DTCP approved plots",
    "RERA registered plots",
    "Tamil Nadu real estate",
  ],
  formatDetection: { telephone: true, address: true, email: true },
  icons: {
    icon: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${spaciloMono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-body bg-ivory text-espresso antialiased">
        <JsonLd data={organisationJsonLd(settings)} />
        <PageTransition />
        <Navbar {...pickNavbarProps(settings)} />
        <div className="h-[76px] max-[480px]:h-[56px]" aria-hidden />
        <main className="flex-1">{children}</main>
        <Footer {...pickFooterProps(settings)} />
        <WhatsAppFAB {...pickFabProps(settings)} />
        <Analytics />
      </body>
    </html>
  );
}
