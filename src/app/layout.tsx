import type { Metadata } from "next";
import { Space_Grotesk, DM_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import PageTransition from "@/components/PageTransition";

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
  title: "Urban Nilam — Land, considered.",
  description:
    "Urban Nilam — plotted developments across Coimbatore and Chennai. Every plot cleared on paper before it's cleared for sale.",
  metadataBase: new URL("https://urbannilam.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${dmSans.variable} ${spaciloMono.variable}`}
    >
      <body className="min-h-screen flex flex-col font-body bg-ivory text-espresso antialiased">
        <PageTransition />
        <Navbar />
        {/* Nav spacer — matches 76px nav height (design.md §4) */}
        <div className="h-[76px] max-[480px]:h-[56px]" aria-hidden />
        <main className="flex-1">{children}</main>
        <Footer />
        <WhatsAppFAB />
      </body>
    </html>
  );
}
