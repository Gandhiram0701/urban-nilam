import type { Metadata } from "next";
import {
  getSiteSettings,
  getServices,
  getPillars,
} from "@/lib/content";
import { paragraphsToPortableText } from "@/types";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Urban Nilam is a Tamil Nadu real estate studio. Plotted developments, villa communities and select commercial projects — built on the quiet discipline of doing the paperwork first.",
  path: "/about",
});
import AboutHero from "@/components/about/AboutHero";
import StoryBlock from "@/components/about/StoryBlock";
import FounderQuote from "@/components/about/FounderQuote";
import ValuesBand from "@/components/about/ValuesBand";
import RegionalPresence from "@/components/about/RegionalPresence";
import TeamGrid from "@/components/about/TeamGrid";
import ClosingCTA from "@/components/about/ClosingCTA";
import type { TeamMember } from "@/types";

const STORY_BODY = `Urban Nilam began with a simple belief: land should be bought with confidence, not anxiety. Over the years, we have helped more than 250+ families find the ground to build their lives on.

Every plot we offer comes with a clear title and a promise to stay beside you long after registration. Because for us, a sale is not the end of a relationship. It is the beginning of one.

With every new layout, our community of families grows, and so does our ambition. We are building more than layouts. We are building a "foundation for generations".`;

export default async function AboutPage() {
  const [settings, services, pillars] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getPillars(),
  ]);

  const storyBlocks = paragraphsToPortableText(STORY_BODY);
  const whatsappDigits = settings.whatsapp.replace(/\D/g, "");
  const establishedLabel = `EST · ${settings.foundedYear} — TAMIL NADU`;

  // Team — placeholder slots only; client fills in Sanity.
  const team: TeamMember[] = [];

  return (
    <>
      <AboutHero services={services} establishedLabel={establishedLabel} />
      <StoryBlock body={storyBlocks} />
      <FounderQuote
        quote={settings.founderQuote}
        attribution={settings.founderName ? `${settings.founderName}, Founder` : ""}
      />
      <ValuesBand pillars={pillars} />
      <RegionalPresence offices={settings.offices} />
      <TeamGrid team={team} />
      <ClosingCTA whatsappDigits={whatsappDigits} />
    </>
  );
}
