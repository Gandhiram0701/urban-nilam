import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import PageTransition from "@/components/PageTransition";
import { getSiteSettings } from "@/lib/content";
import { pickNavbarProps, pickFooterProps, pickFabProps } from "@/lib/layoutProps";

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
  title: "Urban Nilam — Foundation for generations.",
  description:
    "Urban Nilam — plotted developments across Coimbatore and Chennai. Every plot cleared on paper before it's cleared for sale.",
  metadataBase: new URL("https://urbannilam.com"),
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
        <PageTransition />
        <Navbar {...pickNavbarProps(settings)} />
        <div className="h-[76px] max-[480px]:h-[56px]" aria-hidden />
        <main className="flex-1">{children}</main>
        <Footer {...pickFooterProps(settings)} />
        <WhatsAppFAB {...pickFabProps(settings)} />
      </body>
    </html>
  );
}
