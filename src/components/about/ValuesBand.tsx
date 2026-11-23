import type { Pillar } from "@/types";
import { PILLAR_ICONS } from "@/components/icons/PillarIcons";
import PillButton from "@/components/PillButton";

interface Props {
  pillars: Pillar[];
}

/** Strip legacy bracket/number grammar from a pillar tag → sentence case. */
function cleanTag(tag: string): string {
  const inner = tag.replace(/[[\]]/g, "").trim();
  const parts = inner.split("·").map((s) => s.trim());
  const phrase = parts.length > 1 && /^\d+$/.test(parts[0]) ? parts.slice(1).join(" · ") : inner;
  return phrase.charAt(0).toUpperCase() + phrase.slice(1).toLowerCase();
}

/** Values band — design.md §4.4. Dark bg, reused pillars. */
export default function ValuesBand({ pillars }: Props) {
  return (
    <section className="py-[120px] px-10 bg-espresso text-ivory max-md:py-16 max-md:px-5">
      <div className="max-w-content-max mx-auto">
        <div className="grid grid-cols-[1fr_1.2fr] gap-[100px] items-end mb-20 max-md:grid-cols-1 max-md:gap-6 max-md:mb-10">
          <div>
            <div className="eyebrow opacity-55 mb-6">Our values</div>
            <h2 className="serif text-[56px] leading-[0.95] tracking-[-0.03em] m-0 max-md:text-[26px]">
              Creating spaces that stand up on paper.
            </h2>
          </div>
          <div>
            <p className="font-body text-[18px] leading-[1.7] opacity-85 mb-8">
              Three commitments, printed on every brochure. Said out loud at every site visit.
              The reason buyers come back, and send their friends.
            </p>
            <PillButton href="/contact" variant="dark-primary" size="lg">
              Talk to us →
            </PillButton>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-0 border-t border-b border-ivory/15 max-md:grid-cols-1">
          {pillars.map((p, i) => {
            const Icon = PILLAR_ICONS[p.iconKey] ?? PILLAR_ICONS.title;
            return (
              <div
                key={p.tag}
                className={`p-12 ${i < pillars.length - 1 ? "border-r border-ivory/15" : ""} max-md:border-r-0 max-md:border-b max-md:border-ivory/15 max-md:p-7`}
              >
                <Icon className="mb-7" />
                <div className="eyebrow opacity-55 mb-3">{cleanTag(p.tag)}</div>
                <h3 className="serif text-[28px] leading-[1.05] tracking-[-0.02em] mb-5 max-md:text-[22px]">
                  {p.title}
                </h3>
                <p className="font-body text-[15px] leading-[1.7] opacity-85 m-0">
                  {p.body}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
