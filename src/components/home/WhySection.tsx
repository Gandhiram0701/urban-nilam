import type { Pillar } from "@/types";
import SectionHeader from "@/components/SectionHeader";
import { PILLAR_ICONS } from "@/components/icons/PillarIcons";

interface Props {
  pillars: Pillar[];
}

/** Strip legacy bracket/number grammar from a pillar tag → sentence case. */
function cleanTag(tag: string): string {
  const inner = tag.replace(/[[\]]/g, "").trim();
  // Drop a leading "01 · " index if present; keep the human phrase.
  const parts = inner.split("·").map((s) => s.trim());
  const phrase = parts.length > 1 && /^\d+$/.test(parts[0]) ? parts.slice(1).join(" · ") : inner;
  return phrase.charAt(0).toUpperCase() + phrase.slice(1).toLowerCase();
}

/** Why Urban Nilam — the three worries, answered (audit §08 "Keep"). */
export default function WhySection({ pillars }: Props) {
  return (
    <section className="px-10 py-[120px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <SectionHeader
        eyebrow="Why Urban Nilam"
        eyebrowVariant="title"
        heading="Three worries,"
        italicPhrase="answered up front."
        headingSize={44}
        body="Buying land is mostly a series of questions with no polite way to ask them. We answer them before you have to."
      />
      <div className="grid grid-cols-3 gap-0 border-t border-b border-espresso/15 max-md:grid-cols-1">
        {pillars.map((p, i) => {
          const Icon = PILLAR_ICONS[p.iconKey] ?? PILLAR_ICONS.title;
          return (
            <div
              key={p.tag}
              className={`p-12 border-r border-espresso/15 last:border-r-0 max-md:p-7 max-md:border-r-0 ${
                i > 0 ? "max-md:border-t max-md:border-espresso/15" : ""
              }`}
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              <Icon className="mb-6" />
              <div className="eyebrow opacity-65 mb-3" style={{ fontSize: "12px" }}>
                {cleanTag(p.tag)}
              </div>
              <h3 className="serif text-[26px] leading-[1.1] tracking-[-0.02em] mb-4 max-md:text-[22px]">
                {p.title}
              </h3>
              <p className="font-body text-[15px] leading-[1.65] opacity-78 m-0">
                {p.body}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
