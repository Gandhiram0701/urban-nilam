import type { Pillar } from "@/types";
import SectionHeader from "@/components/SectionHeader";
import { PILLAR_ICONS } from "@/components/icons/PillarIcons";

interface Props {
  pillars: Pillar[];
}

/** Why Urban Nilam 3-pillar grid — design.md §1.6, prototype lines 420-448. */
export default function WhySection({ pillars }: Props) {
  return (
    <section className="px-10 py-[140px] max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <SectionHeader
        eyebrow="[WHY · URBAN NILAM]"
        heading="Three worries,"
        italicPhrase="answered up front."
        headingSize={44}
        body="Buying land is mostly a series of questions with no polite way to ask them. We answer them before you have to."
      />
      <div className="grid grid-cols-3 gap-0 border-t border-b border-espresso/15 max-md:grid-cols-2 max-[480px]:grid-cols-1">
        {pillars.map((p, i) => {
          const Icon = PILLAR_ICONS[p.iconKey] ?? PILLAR_ICONS.title;
          return (
            <div
              key={p.tag}
              className="p-12 border-r border-espresso/15 last:border-r-0 max-md:p-7 max-md:[&:nth-child(2n)]:border-r-0 max-[480px]:border-r-0"
              style={{ animationDelay: `${i * 0.12}s` }}
            >
              <Icon className="mb-8" />
              <div className="eyebrow opacity-55 mb-[14px]">{p.tag}</div>
              <h3 className="serif text-[28px] leading-[1.05] tracking-[-0.02em] mb-5 max-md:text-[22px]">
                {p.title}
              </h3>
              <p className="font-body text-[15px] leading-[1.7] opacity-78 m-0">
                {p.body}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
