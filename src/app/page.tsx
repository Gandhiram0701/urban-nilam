import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import DepthCarousel from "@/components/home/DepthCarousel";
import MarqueeBand from "@/components/home/MarqueeBand";
import StatsCounter from "@/components/home/StatsCounter";
import WhySection from "@/components/home/WhySection";
import ChosenGrid from "@/components/home/ChosenGrid";
import PhilosophyBlock from "@/components/home/PhilosophyBlock";
import Certifications from "@/components/home/Certifications";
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

export default async function HomePage() {
  const [settings, featured, pillars] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(),
    getPillars(),
  ]);

  return (
    <>
      <Hero foundedYear={settings.foundedYear} />
      <DepthCarousel projects={featured} />
      <MarqueeBand text={settings.marqueeText} />
      <StatsCounter stats={settings.stats} />
      <WhySection pillars={pillars} />
      <ChosenGrid projects={featured} />
      <PhilosophyBlock quote={PHILOSOPHY_QUOTE} />
      <Certifications certifications={settings.certifications} />
    </>
  );
}
