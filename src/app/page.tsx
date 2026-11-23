import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import WhySection from "@/components/home/WhySection";
import MarqueeBand from "@/components/home/MarqueeBand";
import PhilosophyBlock from "@/components/home/PhilosophyBlock";
import ProofBand from "@/components/home/ProofBand";
import DepthCarousel from "@/components/home/DepthCarousel";
import ChosenGrid from "@/components/home/ChosenGrid";
import InvitationBand from "@/components/home/InvitationBand";
import {
  getSiteSettings,
  getFeaturedProjects,
  getPillars,
} from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Urban Nilam — Foundation for generations.",
  description:
    "Plotted developments across Coimbatore and Chennai. Every title read, every line drawn — before the first spade turns.",
  path: "/",
});

const PHILOSOPHY_QUOTE =
  "We treat every plot as a decision — what to clear on paper, what to keep on the land, what a family will build here in twenty years. The right ground is the shortest part of a good home.";

/**
 * Home page re-sequenced into the audit arc (§04):
 *   1. Ache        — Hero: "Land your family won't have to question."
 *   2. Fear        — WhySection: the three worries, answered up front
 *   3. Promise     — PhilosophyBlock: how we treat every plot
 *   4. Proof       — ProofBand: approvals as reassurance (folds in certs)
 *   5. The places  — DepthCarousel + ChosenGrid: the actual plots
 *   6. Invitation  — InvitationBand: one easy next step
 *
 * Removed from the composition (audit §08 "Kill"): the old Certifications wall
 * («CONFIRM» placeholders) and StatsCounter (0+ zero counters). Those component
 * files remain in the repo but are no longer imported here.
 */
export default async function HomePage() {
  const [settings, featured, pillars] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(),
    getPillars(),
  ]);

  return (
    <>
      {/* 1 · Ache */}
      <Hero foundedYear={settings.foundedYear} />
      {/* 2 · Fear */}
      <WhySection pillars={pillars} />
      <MarqueeBand text={settings.marqueeText} />
      {/* 3 · Promise */}
      <PhilosophyBlock quote={PHILOSOPHY_QUOTE} />
      {/* 4 · Proof (approvals folded in) */}
      <ProofBand certifications={settings.certifications} foundedYear={settings.foundedYear} />
      {/* 5 · The places */}
      <DepthCarousel projects={featured} />
      <ChosenGrid projects={featured} />
      {/* 6 · Invitation */}
      <InvitationBand whatsappDigits={settings.whatsapp.replace(/[^\d]/g, "")} />
    </>
  );
}
