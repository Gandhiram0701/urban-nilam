import type { Project } from "@/types";
import PillButton from "@/components/PillButton";

interface Props {
  project: Project;
  whatsappDigits: string;
}

/** Enquire — design.md §3.11. */
export default function EnquireCTA({ project: p, whatsappDigits }: Props) {
  const waText = encodeURIComponent(`Hi, I'd like to enquire about ${p.name}.`);
  return (
    <div id="enquire" className="py-24 max-md:py-12">
      <div className="eyebrow opacity-55 mb-7">[08 · ENQUIRE]</div>
      <div className="grid grid-cols-2 gap-10 items-center max-md:grid-cols-1 max-md:gap-5">
        <p className="serif text-[32px] leading-[1.1] tracking-[-0.02em] m-0 max-md:text-[22px]">
          Come see it in daylight.
        </p>
        <div className="flex gap-3 flex-wrap">
          <PillButton href="/contact" variant="brass" size="lg">
            Enquire · {p.name} →
          </PillButton>
          {whatsappDigits ? (
            <PillButton
              href={`https://wa.me/${whatsappDigits}?text=${waText}`}
              variant="outlined"
              size="lg"
              external
            >
              WhatsApp →
            </PillButton>
          ) : null}
        </div>
      </div>
    </div>
  );
}
