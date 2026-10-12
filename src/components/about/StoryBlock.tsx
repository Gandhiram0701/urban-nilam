import type { PortableTextBlock } from "@/types";
import MaskReveal from "@/components/MaskReveal";
import Writeup from "@/components/Writeup";
import PillButton from "@/components/PillButton";

interface Props {
  body: PortableTextBlock[];
  caption?: string;
}

const STORY_IMG =
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1200&q=80";

/** Story block — design.md §4.2. */
export default function StoryBlock({ body, caption = "— HEAD OFFICE · COIMBATORE" }: Props) {
  return (
    <section className="px-10 py-[120px] pb-24 max-w-content-max mx-auto max-md:px-5 max-md:py-16">
      <div className="grid grid-cols-[1fr_1.4fr] gap-[100px] items-start max-md:grid-cols-1 max-md:gap-9">
        <div>
          <div
            className="h-[460px] rounded-md bg-cover bg-center max-md:h-[280px]"
            style={{ backgroundImage: `url(${STORY_IMG})` }}
          />
          <div className="font-body opacity-55 mt-3 tracking-[0.1em]" style={{ fontSize: "12px" }}>
            {caption}
          </div>
        </div>
        <div>
          <div className="eyebrow opacity-50 mb-8">
            <MaskReveal>[ABOUT · STUDIO]</MaskReveal>
          </div>
          <h2 className="serif text-[56px] leading-[0.95] tracking-[-0.03em] m-0 mb-12 max-md:text-[26px]">
            <MaskReveal>The Urban Nilam</MaskReveal>
            <br />
            <MaskReveal delay={150}>
              <span className="italic opacity-55">story.</span>
            </MaskReveal>
          </h2>
          <Writeup blocks={body} />
          <div className="mt-10">
            <PillButton href="/projects" variant="brass" size="md">
              View our projects →
            </PillButton>
          </div>
        </div>
      </div>
    </section>
  );
}
