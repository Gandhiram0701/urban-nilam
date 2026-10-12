import MaskReveal from "@/components/MaskReveal";

interface Props {
  quote: string;
  attribution: string;
}

/** Founder pull quote — design.md §4.3. */
export default function FounderQuote({ quote, attribution }: Props) {
  if (!quote) return null;
  return (
    <section className="px-10 py-20 pb-[120px] max-md:px-5 max-md:py-10">
      <div className="max-w-content-narrow mx-auto text-center">
        <div className="eyebrow opacity-50 mb-10">[FOUNDER · NOTE]</div>
        <p className="serif text-[56px] leading-[1.1] tracking-[-0.025em] m-0 mb-12 max-md:text-[22px]">
          <MaskReveal>&ldquo;{quote}&rdquo;</MaskReveal>
        </p>
        {attribution ? (
          <div className="eyebrow opacity-70">— {attribution.toUpperCase()}</div>
        ) : null}
      </div>
    </section>
  );
}
